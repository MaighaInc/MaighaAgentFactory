import { createPublicKey, verify, type KeyObject } from "node:crypto";

export class IamError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = "IamError";
    this.status = status;
    this.code = code;
  }
}

export interface IamClaims {
  sub: string;
  email: string;
  subjectType: string;
  sessionId: string | null;
  audience: string[];
  issuer: string;
  expiresAt: number;
}

export interface IamResource {
  organizationId: string;
  type: "organization" | "workspace" | "project";
  id?: string;
}

export interface IamAuthorizeResult {
  allowed: boolean;
  reason: string | null;
  membershipStatus: string | null;
}

export interface IamClientOptions {
  issuer: string;
  audience: string;
  jwksUrl: string;
  authzUrl: string;
  timeoutMs: number;
  now?: () => number;
}

interface JwkEntry {
  kid?: string;
  kty?: string;
  alg?: string;
  use?: string;
  n?: string;
  e?: string;
}

function base64UrlJson(segment: string): Record<string, unknown> {
  try {
    return JSON.parse(Buffer.from(segment, "base64url").toString("utf8")) as Record<string, unknown>;
  } catch {
    throw new IamError(401, "iam_token_invalid", "The IAM access token is malformed.");
  }
}

function normalizeIssuer(value: string): string {
  return value.replace(/\/+$/, "");
}

// Verifies IAM-issued RS256 access tokens against the IAM JWKS endpoint and
// asks IAM for a fresh authorization decision for each request.
export class IamClient {
  private readonly options: IamClientOptions;
  private readonly keys = new Map<string, KeyObject>();
  private keysFetchedAt = 0;
  private readonly now: () => number;

  constructor(options: IamClientOptions) {
    this.options = options;
    this.now = options.now ?? Date.now;
  }

  private async loadKeys(force: boolean): Promise<void> {
    const age = this.now() - this.keysFetchedAt;
    if (!force && this.keys.size > 0 && age < 300_000) {
      return;
    }
    let response: Response;
    try {
      response = await fetch(this.options.jwksUrl, {
        headers: { accept: "application/json" },
        signal: AbortSignal.timeout(this.options.timeoutMs),
      });
    } catch {
      throw new IamError(503, "iam_unavailable", "The IAM signing keys could not be loaded.");
    }
    if (!response.ok) {
      throw new IamError(503, "iam_unavailable", "The IAM signing keys could not be loaded.");
    }
    const body = (await response.json().catch(() => null)) as { keys?: JwkEntry[] } | null;
    if (!body || !Array.isArray(body.keys)) {
      throw new IamError(503, "iam_unavailable", "The IAM signing key document is not valid.");
    }
    this.keys.clear();
    for (const jwk of body.keys) {
      if (jwk.kty !== "RSA" || !jwk.n || !jwk.e) {
        continue;
      }
      const kid = jwk.kid ?? "default";
      try {
        this.keys.set(kid, createPublicKey({ key: { kty: "RSA", n: jwk.n, e: jwk.e }, format: "jwk" }));
      } catch {
        // Skip keys that cannot be parsed.
      }
    }
    this.keysFetchedAt = this.now();
    if (this.keys.size === 0) {
      throw new IamError(503, "iam_unavailable", "IAM did not publish a usable signing key.");
    }
  }

  async verifyToken(token: string): Promise<IamClaims> {
    const parts = token.split(".");
    if (parts.length !== 3 || token.length > 8192) {
      throw new IamError(401, "iam_token_invalid", "The IAM access token is malformed.");
    }
    const [headerPart, payloadPart, signaturePart] = parts as [string, string, string];
    const header = base64UrlJson(headerPart);
    if (header.alg !== "RS256") {
      throw new IamError(401, "iam_token_invalid", "The IAM access token algorithm is not allowed.");
    }
    const kid = typeof header.kid === "string" ? header.kid : "default";
    await this.loadKeys(false);
    let key = this.keys.get(kid);
    if (!key) {
      await this.loadKeys(true);
      key = this.keys.get(kid);
    }
    if (!key) {
      throw new IamError(401, "iam_token_invalid", "The IAM access token key is not known.");
    }
    const valid = verify(
      "RSA-SHA256",
      Buffer.from(`${headerPart}.${payloadPart}`, "utf8"),
      key,
      Buffer.from(signaturePart, "base64url"),
    );
    if (!valid) {
      throw new IamError(401, "iam_token_invalid", "The IAM access token signature is not valid.");
    }
    const claims = base64UrlJson(payloadPart);
    const nowSeconds = Math.floor(this.now() / 1000);
    if (typeof claims.iss !== "string" || normalizeIssuer(claims.iss) !== normalizeIssuer(this.options.issuer)) {
      throw new IamError(401, "iam_token_invalid", "The IAM access token issuer is not valid.");
    }
    const audience = Array.isArray(claims.aud)
      ? claims.aud.filter((item): item is string => typeof item === "string")
      : typeof claims.aud === "string"
        ? [claims.aud]
        : [];
    if (!audience.includes(this.options.audience)) {
      throw new IamError(401, "iam_token_invalid", "The IAM access token was not issued for this product.");
    }
    if (typeof claims.exp !== "number" || claims.exp <= nowSeconds) {
      throw new IamError(401, "iam_token_expired", "The IAM access token has expired.");
    }
    if (typeof claims.nbf === "number" && claims.nbf > nowSeconds + 30) {
      throw new IamError(401, "iam_token_invalid", "The IAM access token is not valid yet.");
    }
    if (typeof claims.sub !== "string" || claims.sub === "") {
      throw new IamError(401, "iam_token_invalid", "The IAM access token has no subject.");
    }
    return {
      sub: claims.sub,
      email: typeof claims.email === "string" ? claims.email : "",
      subjectType: typeof claims.subject_type === "string" ? claims.subject_type : "user",
      sessionId: typeof claims.sid === "string" ? claims.sid : null,
      audience,
      issuer: claims.iss,
      expiresAt: claims.exp,
    };
  }

  // Fresh check. No decision cache: a revoked session or removed binding is
  // denied on the next request.
  async authorize(token: string, permission: string, resource: IamResource): Promise<IamAuthorizeResult> {
    let response: Response;
    try {
      response = await fetch(this.options.authzUrl, {
        method: "POST",
        headers: {
          authorization: `Bearer ${token}`,
          "content-type": "application/json",
          accept: "application/json",
        },
        body: JSON.stringify({ permission, resource }),
        signal: AbortSignal.timeout(this.options.timeoutMs),
      });
    } catch {
      throw new IamError(503, "iam_unavailable", "The IAM authorization check is not available.");
    }
    if (response.status === 401) {
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      const code = body?.error === "session_revoked" ? "session_revoked" : "iam_token_invalid";
      throw new IamError(401, code, "The IAM session is not valid.");
    }
    if (!response.ok) {
      throw new IamError(503, "iam_unavailable", "The IAM authorization check failed.");
    }
    const body = (await response.json().catch(() => null)) as {
      allowed?: unknown;
      reason?: unknown;
      membershipStatus?: unknown;
    } | null;
    if (!body || typeof body.allowed !== "boolean") {
      throw new IamError(503, "iam_unavailable", "The IAM authorization response is not valid.");
    }
    return {
      allowed: body.allowed,
      reason: typeof body.reason === "string" ? body.reason : null,
      membershipStatus: typeof body.membershipStatus === "string" ? body.membershipStatus : null,
    };
  }
}
