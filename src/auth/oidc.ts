import { createHash, createPublicKey, randomBytes, verify as verifySignature, type webcrypto } from "node:crypto";
import { parseRolesClaim } from "./roles.js";
import type { AuthUser } from "./sessions.js";

export type OidcErrorCode = "auth_not_configured" | "invalid_auth" | "auth_failed";

export class OidcError extends Error {
  readonly code: OidcErrorCode;

  constructor(code: OidcErrorCode, message: string) {
    super(message);
    this.name = "OidcError";
    this.code = code;
  }
}

export interface OidcSettings {
  issuer: string;
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  scopes: string;
  rolesClaim: string;
}

export interface OidcDiscovery {
  issuer: string;
  authorizationEndpoint: string;
  tokenEndpoint: string;
  jwksUri: string;
}

interface IdTokenClaims {
  iss?: unknown;
  sub?: unknown;
  aud?: unknown;
  exp?: unknown;
  iat?: unknown;
  nonce?: unknown;
  email?: unknown;
  name?: unknown;
  preferred_username?: unknown;
}

interface Jwk extends Record<string, unknown> {
  kid?: unknown;
  kty?: unknown;
  use?: unknown;
  alg?: unknown;
}

interface AlgorithmInfo {
  digest: string;
  kty: "RSA" | "EC";
  dsaEncoding?: "ieee-p1363";
}

const algorithms: Record<string, AlgorithmInfo> = {
  RS256: { digest: "RSA-SHA256", kty: "RSA" },
  RS384: { digest: "RSA-SHA384", kty: "RSA" },
  RS512: { digest: "RSA-SHA512", kty: "RSA" },
  ES256: { digest: "SHA256", kty: "EC", dsaEncoding: "ieee-p1363" },
  ES384: { digest: "SHA384", kty: "EC", dsaEncoding: "ieee-p1363" },
  ES512: { digest: "SHA512", kty: "EC", dsaEncoding: "ieee-p1363" },
};

const requestTimeoutMs = 10_000;
const jwksCacheMs = 5 * 60 * 1000;

export function isOidcConfigured(settings: Pick<OidcSettings, "issuer" | "clientId">): boolean {
  return settings.issuer !== "" && settings.clientId !== "";
}

export function createCodeVerifier(): string {
  return randomBytes(32).toString("base64url");
}

export function codeChallengeFor(verifier: string): string {
  return createHash("sha256").update(verifier, "ascii").digest("base64url");
}

export function createStateToken(): string {
  return randomBytes(24).toString("base64url");
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isHttpUrl(value: unknown): value is string {
  if (typeof value !== "string" || value === "") {
    return false;
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function normalizeIssuer(value: string): string {
  return value.replace(/\/+$/, "");
}

function decodeJwtPart(part: string, name: string): unknown {
  try {
    return JSON.parse(Buffer.from(part, "base64url").toString("utf8")) as unknown;
  } catch {
    throw new OidcError("auth_failed", `The identity provider ID token ${name} is not valid.`);
  }
}

export class OidcClient {
  private discovery: OidcDiscovery | null = null;
  private jwks: Jwk[] = [];
  private jwksFetchedAt = 0;

  constructor(
    private readonly settings: OidcSettings,
    private readonly fetchImpl: typeof fetch = fetch,
    private readonly now: () => number = Date.now,
  ) {}

  async discover(): Promise<OidcDiscovery> {
    if (this.discovery) {
      return this.discovery;
    }
    const document = await this.fetchJson(`${normalizeIssuer(this.settings.issuer)}/.well-known/openid-configuration`);
    if (!isRecord(document)) {
      throw new OidcError("auth_failed", "The identity provider discovery document is not valid.");
    }
    const { issuer, authorization_endpoint: authorizationEndpoint, token_endpoint: tokenEndpoint, jwks_uri: jwksUri } = document;
    if (
      typeof issuer !== "string" ||
      normalizeIssuer(issuer) !== normalizeIssuer(this.settings.issuer) ||
      !isHttpUrl(authorizationEndpoint) ||
      !isHttpUrl(tokenEndpoint) ||
      !isHttpUrl(jwksUri)
    ) {
      throw new OidcError("auth_failed", "The identity provider discovery document is missing required fields.");
    }
    this.discovery = { issuer: normalizeIssuer(issuer), authorizationEndpoint, tokenEndpoint, jwksUri };
    return this.discovery;
  }

  async authorizationUrl(input: { state: string; nonce: string; codeChallenge: string }): Promise<string> {
    const discovery = await this.discover();
    const url = new URL(discovery.authorizationEndpoint);
    url.searchParams.set("response_type", "code");
    url.searchParams.set("client_id", this.settings.clientId);
    url.searchParams.set("redirect_uri", this.settings.redirectUri);
    url.searchParams.set("scope", this.settings.scopes);
    url.searchParams.set("state", input.state);
    url.searchParams.set("nonce", input.nonce);
    url.searchParams.set("code_challenge", input.codeChallenge);
    url.searchParams.set("code_challenge_method", "S256");
    return url.toString();
  }

  async exchangeCode(input: { code: string; codeVerifier: string; nonce: string }): Promise<AuthUser> {
    const discovery = await this.discover();
    const form = new URLSearchParams({
      grant_type: "authorization_code",
      code: input.code,
      redirect_uri: this.settings.redirectUri,
      client_id: this.settings.clientId,
      code_verifier: input.codeVerifier,
    });
    if (this.settings.clientSecret !== "") {
      form.set("client_secret", this.settings.clientSecret);
    }

    let response: Response;
    try {
      response = await this.fetchImpl(discovery.tokenEndpoint, {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded", accept: "application/json" },
        body: form.toString(),
        signal: AbortSignal.timeout(requestTimeoutMs),
      });
    } catch {
      throw new OidcError("auth_failed", "The identity provider token request failed.");
    }
    if (!response.ok) {
      throw new OidcError("auth_failed", `The identity provider rejected the token request with status ${response.status}.`);
    }

    let body: unknown;
    try {
      body = (await response.json()) as unknown;
    } catch {
      throw new OidcError("auth_failed", "The identity provider token response is not valid JSON.");
    }
    const idToken = isRecord(body) && typeof body.id_token === "string" ? body.id_token : "";
    if (idToken === "") {
      throw new OidcError("auth_failed", "The identity provider token response has no ID token.");
    }
    return this.verifyIdToken(idToken, input.nonce);
  }

  async verifyIdToken(idToken: string, expectedNonce: string): Promise<AuthUser> {
    const parts = idToken.split(".");
    const encodedHeader = parts[0];
    const encodedPayload = parts[1];
    const encodedSignature = parts[2];
    if (parts.length !== 3 || !encodedHeader || !encodedPayload || !encodedSignature) {
      throw new OidcError("auth_failed", "The identity provider ID token is not valid.");
    }

    const header = decodeJwtPart(encodedHeader, "header");
    const claims = decodeJwtPart(encodedPayload, "payload");
    if (!isRecord(header) || !isRecord(claims)) {
      throw new OidcError("auth_failed", "The identity provider ID token is not valid.");
    }

    const algorithm = typeof header.alg === "string" ? algorithms[header.alg] : undefined;
    if (!algorithm || typeof header.alg !== "string") {
      throw new OidcError("auth_failed", "The identity provider ID token uses an unsupported algorithm.");
    }
    const kid = typeof header.kid === "string" ? header.kid : undefined;
    const signature = Buffer.from(encodedSignature, "base64url");
    const signedData = Buffer.from(`${encodedHeader}.${encodedPayload}`, "ascii");

    let key = await this.findKey(kid, header.alg, algorithm.kty);
    if (!key) {
      key = await this.findKey(kid, header.alg, algorithm.kty, true);
    }
    if (!key) {
      throw new OidcError("auth_failed", "The identity provider signing key is unknown.");
    }

    let valid = false;
    try {
      const publicKey = createPublicKey({ key: key as unknown as webcrypto.JsonWebKey, format: "jwk" });
      valid =
        algorithm.dsaEncoding === undefined
          ? verifySignature(algorithm.digest, signedData, publicKey, signature)
          : verifySignature(algorithm.digest, signedData, { key: publicKey, dsaEncoding: algorithm.dsaEncoding }, signature);
    } catch {
      valid = false;
    }
    if (!valid) {
      throw new OidcError("auth_failed", "The identity provider ID token signature is not valid.");
    }

    const validatedClaims = claims as IdTokenClaims;
    const issuer = typeof validatedClaims.iss === "string" ? normalizeIssuer(validatedClaims.iss) : "";
    if (issuer !== normalizeIssuer(this.settings.issuer)) {
      throw new OidcError("auth_failed", "The identity provider ID token issuer is not valid.");
    }
    const audience = validatedClaims.aud;
    const audienceMatches =
      typeof audience === "string"
        ? audience === this.settings.clientId
        : Array.isArray(audience) && audience.includes(this.settings.clientId);
    if (!audienceMatches) {
      throw new OidcError("auth_failed", "The identity provider ID token audience is not valid.");
    }
    const expiresAt = validatedClaims.exp;
    if (typeof expiresAt !== "number" || !Number.isFinite(expiresAt) || expiresAt * 1000 <= this.now()) {
      throw new OidcError("auth_failed", "The identity provider ID token is expired.");
    }
    if (validatedClaims.nonce !== expectedNonce) {
      throw new OidcError("auth_failed", "The identity provider ID token nonce is not valid.");
    }
    const subject = typeof validatedClaims.sub === "string" ? validatedClaims.sub : "";
    if (subject === "") {
      throw new OidcError("auth_failed", "The identity provider ID token has no subject.");
    }

    return {
      subject,
      email: typeof validatedClaims.email === "string" ? validatedClaims.email : "",
      name:
        typeof validatedClaims.name === "string"
          ? validatedClaims.name
          : typeof validatedClaims.preferred_username === "string"
            ? validatedClaims.preferred_username
            : "",
      roles: parseRolesClaim((claims as Record<string, unknown>)[this.settings.rolesClaim]),
    };
  }

  private async findKey(kid: string | undefined, alg: string, kty: "RSA" | "EC", refresh = false): Promise<Jwk | null> {
    if (refresh || this.jwks.length === 0 || this.now() - this.jwksFetchedAt > jwksCacheMs) {
      await this.loadJwks();
    }
    return this.jwks.find((key) => {
      if (key.kty !== kty) {
        return false;
      }
      if (key.use !== undefined && key.use !== "sig") {
        return false;
      }
      if (key.alg !== undefined && key.alg !== alg) {
        return false;
      }
      return kid === undefined || key.kid === kid;
    }) ?? null;
  }

  private async loadJwks(): Promise<void> {
    const discovery = await this.discover();
    const document = await this.fetchJson(discovery.jwksUri);
    if (!isRecord(document) || !Array.isArray(document.keys)) {
      throw new OidcError("auth_failed", "The identity provider signing keys are not valid.");
    }
    this.jwks = document.keys.filter((key): key is Jwk => isRecord(key));
    this.jwksFetchedAt = this.now();
  }

  private async fetchJson(url: string): Promise<unknown> {
    let response: Response;
    try {
      response = await this.fetchImpl(url, {
        headers: { accept: "application/json" },
        signal: AbortSignal.timeout(requestTimeoutMs),
      });
    } catch {
      throw new OidcError("auth_failed", "The identity provider request failed.");
    }
    if (!response.ok) {
      throw new OidcError("auth_failed", `The identity provider returned status ${response.status}.`);
    }
    try {
      return (await response.json()) as unknown;
    } catch {
      throw new OidcError("auth_failed", "The identity provider response is not valid JSON.");
    }
  }
}
