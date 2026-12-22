import assert from "node:assert/strict";
import test from "node:test";
import { codeChallengeFor, createCodeVerifier, OidcClient, OidcError } from "./oidc.js";

test("codeChallengeFor matches the RFC 7636 S256 example", () => {
  assert.equal(
    codeChallengeFor("dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk"),
    "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM",
  );
});

test("createCodeVerifier returns a URL-safe verifier of at least 43 characters", () => {
  const verifier = createCodeVerifier();
  assert.match(verifier, /^[A-Za-z0-9_-]{43,}$/);
  assert.notEqual(createCodeVerifier(), verifier);
});

function clientWithTokenResponse(idToken: string): OidcClient {
  const issuer = "https://id.example.test";
  const fetchStub = (async (input: string | URL | Request) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
    if (url.endsWith("/.well-known/openid-configuration")) {
      return new Response(
        JSON.stringify({
          issuer,
          authorization_endpoint: `${issuer}/authorize`,
          token_endpoint: `${issuer}/token`,
          jwks_uri: `${issuer}/jwks`,
        }),
        { status: 200, headers: { "content-type": "application/json" } },
      );
    }
    return new Response(JSON.stringify({ id_token: idToken }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  }) as typeof fetch;

  return new OidcClient(
    {
      issuer,
      clientId: "maf-test-client",
      clientSecret: "",
      redirectUri: "http://127.0.0.1:3801/api/auth/callback",
      scopes: "openid profile email",
      rolesClaim: "roles",
    },
    fetchStub,
  );
}

function unsignedToken(header: object, claims: object): string {
  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
  return `${encode(header)}.${encode(claims)}.c2lnbmF0dXJl`;
}

test("OidcClient rejects an ID token with algorithm none", async () => {
  const token = unsignedToken(
    { alg: "none", typ: "JWT" },
    { iss: "https://id.example.test", sub: "user-1", aud: "maf-test-client", exp: 9_999_999_999, nonce: "n1" },
  );
  const client = clientWithTokenResponse(token);
  await assert.rejects(
    () => client.exchangeCode({ code: "code-1", codeVerifier: "verifier", nonce: "n1" }),
    (error: unknown) => error instanceof OidcError && error.code === "auth_failed",
  );
});

test("OidcClient reports auth_failed when the token endpoint returns no ID token", async () => {
  const issuer = "https://id.example.test";
  const fetchStub = (async (input: string | URL | Request) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
    if (url.endsWith("/.well-known/openid-configuration")) {
      return new Response(
        JSON.stringify({
          issuer,
          authorization_endpoint: `${issuer}/authorize`,
          token_endpoint: `${issuer}/token`,
          jwks_uri: `${issuer}/jwks`,
        }),
        { status: 200, headers: { "content-type": "application/json" } },
      );
    }
    return new Response(JSON.stringify({ token_type: "Bearer" }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  }) as typeof fetch;

  const client = new OidcClient(
    {
      issuer,
      clientId: "maf-test-client",
      clientSecret: "",
      redirectUri: "http://127.0.0.1:3801/api/auth/callback",
      scopes: "openid profile email",
      rolesClaim: "roles",
    },
    fetchStub,
  );
  await assert.rejects(
    () => client.exchangeCode({ code: "code-1", codeVerifier: "verifier", nonce: "n1" }),
    (error: unknown) => error instanceof OidcError && error.code === "auth_failed",
  );
});
