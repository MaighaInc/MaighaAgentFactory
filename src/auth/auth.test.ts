import assert from "node:assert/strict";
import { createHash, generateKeyPairSync, randomBytes, sign } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { createServer as createHttpServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { loadConfig } from "../config.js";
import { createLogger } from "../logger.js";
import { openProjectStore, type ProjectStore } from "../projects/store.js";
import { startFactoryServer } from "../server.js";
import { codeChallengeFor } from "./oidc.js";

interface FakeProvider {
  issuer: string;
  clientId: string;
  clientSecret: string;
  nonceOverride: string | null;
  tokenStatus: number | null;
  roles: unknown;
  subject: string;
  lastTokenRequest: URLSearchParams | null;
  close(): Promise<void>;
}

async function startProvider(): Promise<FakeProvider> {
  const clientId = "maf-test-client";
  const clientSecret = "test-secret";
  const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const publicJwk = publicKey.export({ format: "jwk" });
  const kid = "test-key-1";
  const codes = new Map<string, { codeChallenge: string; nonce: string; redirectUri: string }>();

  const provider: FakeProvider = {
    issuer: "",
    clientId,
    clientSecret,
    nonceOverride: null,
    tokenStatus: null,
    roles: ["operator"],
    subject: "user-1",
    lastTokenRequest: null,
    close: async () => {},
  };

  const server: Server = createHttpServer(async (request, response) => {
    const url = new URL(request.url ?? "/", "http://127.0.0.1");
    if (request.method === "GET" && url.pathname === "/.well-known/openid-configuration") {
      response.writeHead(200, { "content-type": "application/json" });
      response.end(
        JSON.stringify({
          issuer: provider.issuer,
          authorization_endpoint: `${provider.issuer}/authorize`,
          token_endpoint: `${provider.issuer}/token`,
          jwks_uri: `${provider.issuer}/jwks`,
        }),
      );
      return;
    }
    if (request.method === "GET" && url.pathname === "/jwks") {
      response.writeHead(200, { "content-type": "application/json" });
      response.end(JSON.stringify({ keys: [{ ...publicJwk, kid, use: "sig", alg: "RS256" }] }));
      return;
    }
    if (request.method === "GET" && url.pathname === "/authorize") {
      const params = url.searchParams;
      const valid =
        params.get("response_type") === "code" &&
        params.get("client_id") === clientId &&
        params.get("code_challenge_method") === "S256" &&
        (params.get("code_challenge") ?? "") !== "" &&
        (params.get("scope") ?? "").split(" ").includes("openid") &&
        (params.get("state") ?? "") !== "" &&
        (params.get("nonce") ?? "") !== "" &&
        (params.get("redirect_uri") ?? "") !== "";
      if (!valid) {
        response.writeHead(400, { "content-type": "text/plain" });
        response.end("invalid authorize request");
        return;
      }
      const code = randomBytes(16).toString("hex");
      codes.set(code, {
        codeChallenge: params.get("code_challenge") ?? "",
        nonce: params.get("nonce") ?? "",
        redirectUri: params.get("redirect_uri") ?? "",
      });
      const redirect = new URL(params.get("redirect_uri") ?? "");
      redirect.searchParams.set("code", code);
      redirect.searchParams.set("state", params.get("state") ?? "");
      response.writeHead(302, { location: redirect.toString() });
      response.end();
      return;
    }
    if (request.method === "POST" && url.pathname === "/token") {
      const chunks: Buffer[] = [];
      for await (const chunk of request) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      }
      const form = new URLSearchParams(Buffer.concat(chunks).toString("utf8"));
      provider.lastTokenRequest = form;
      if (provider.tokenStatus !== null) {
        response.writeHead(provider.tokenStatus, { "content-type": "application/json" });
        response.end(JSON.stringify({ error: "invalid_grant" }));
        return;
      }
      const code = form.get("code") ?? "";
      const record = codes.get(code);
      codes.delete(code);
      const verifier = form.get("code_verifier") ?? "";
      const challenge = createHash("sha256").update(verifier, "ascii").digest("base64url");
      const valid =
        record !== undefined &&
        form.get("grant_type") === "authorization_code" &&
        form.get("client_id") === clientId &&
        form.get("client_secret") === clientSecret &&
        form.get("redirect_uri") === record.redirectUri &&
        challenge === record.codeChallenge;
      if (!valid || !record) {
        response.writeHead(400, { "content-type": "application/json" });
        response.end(JSON.stringify({ error: "invalid_grant" }));
        return;
      }
      const nowSeconds = Math.floor(Date.now() / 1000);
      const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
      const header = encode({ alg: "RS256", typ: "JWT", kid });
      const payload = encode({
        iss: provider.issuer,
        sub: provider.subject,
        aud: clientId,
        exp: nowSeconds + 300,
        iat: nowSeconds,
        nonce: provider.nonceOverride ?? record.nonce,
        email: "operator@example.test",
        name: "Test Operator",
        ...(provider.roles === undefined ? {} : { roles: provider.roles }),
      });
      const signature = sign("RSA-SHA256", Buffer.from(`${header}.${payload}`), privateKey).toString("base64url");
      response.writeHead(200, { "content-type": "application/json" });
      response.end(JSON.stringify({ id_token: `${header}.${payload}.${signature}`, token_type: "Bearer" }));
      return;
    }
    response.writeHead(404, { "content-type": "text/plain" });
    response.end("not found");
  });

  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", () => resolve()));
  const address = server.address() as AddressInfo;
  provider.issuer = `http://127.0.0.1:${address.port}`;
  provider.close = () =>
    new Promise<void>((resolve, reject) => {
      server.close((error) => {
        if (error) {
          reject(error);
          return;
        }
        resolve();
      });
    });
  return provider;
}

async function withAuthServer(
  run: (context: { baseUrl: string; provider: FakeProvider | null }) => Promise<void>,
  options: { configure?: boolean; now?: () => number } = {},
): Promise<void> {
  const workspaceRoot = mkdtempSync(join(tmpdir(), "maigha-auth-workspace-"));
  const provider = options.configure === false ? null : await startProvider();
  const config = loadConfig({
    NODE_ENV: "test",
    LOG_LEVEL: "error",
    WORKSPACE_ROOT: workspaceRoot,
    ...(provider
      ? {
          OIDC_ISSUER: provider.issuer,
          OIDC_CLIENT_ID: provider.clientId,
          OIDC_CLIENT_SECRET: provider.clientSecret,
          OIDC_REDIRECT_URI: "http://127.0.0.1:3801/api/auth/callback",
          OIDC_SESSION_TTL_MS: "60000",
          DASHBOARD_URL: "http://127.0.0.1:3801/",
        }
      : {}),
  });
  const logger = createLogger(config.logLevel);
  const projects: ProjectStore = openProjectStore(":memory:");
  const server = await startFactoryServer(config, logger, projects, 0, options.now);
  const address = server.address() as AddressInfo;

  try {
    await run({ baseUrl: `http://127.0.0.1:${address.port}`, provider });
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => {
        if (error) {
          reject(error);
          return;
        }
        resolve();
      });
    });
    projects.close();
    await provider?.close();
    rmSync(workspaceRoot, { recursive: true, force: true });
  }
}

interface StartedLogin {
  authorizationUrl: URL;
  state: string;
  stateCookie: string;
  stateCookieHeader: string;
}

async function startLogin(baseUrl: string): Promise<StartedLogin> {
  const response = await fetch(`${baseUrl}/auth/login`, { redirect: "manual" });
  assert.equal(response.status, 302);
  const location = response.headers.get("location") ?? "";
  const authorizationUrl = new URL(location);
  const state = authorizationUrl.searchParams.get("state") ?? "";
  const setCookie = response.headers.getSetCookie().find((cookie) => cookie.startsWith("maf_auth_state="));
  assert.ok(setCookie);
  return {
    authorizationUrl,
    state,
    stateCookie: setCookie.split(";")[0] ?? "",
    stateCookieHeader: setCookie,
  };
}

async function authorizeAtProvider(authorizationUrl: URL): Promise<{ code: string; state: string }> {
  const response = await fetch(authorizationUrl, { redirect: "manual" });
  assert.equal(response.status, 302);
  const location = new URL(response.headers.get("location") ?? "");
  return {
    code: location.searchParams.get("code") ?? "",
    state: location.searchParams.get("state") ?? "",
  };
}

test("GET /auth/session reports an unconfigured login and GET /auth/login returns auth_not_configured", async () => {
  await withAuthServer(
    async ({ baseUrl }) => {
      const sessionResponse = await fetch(`${baseUrl}/auth/session`);
      assert.equal(sessionResponse.status, 200);
      assert.deepEqual(await sessionResponse.json(), {
        configured: false,
        authenticated: false,
        user: null,
        csrfToken: null,
        expiresAt: null,
      });

      const loginResponse = await fetch(`${baseUrl}/auth/login`, { redirect: "manual" });
      assert.equal(loginResponse.status, 503);
      const body = (await loginResponse.json()) as { error: string };
      assert.equal(body.error, "auth_not_configured");
    },
    { configure: false },
  );
});

test("OIDC login flow uses PKCE, sets a session cookie, and logout ends the session", async () => {
  await withAuthServer(async ({ baseUrl, provider }) => {
    assert.ok(provider);

    const before = await fetch(`${baseUrl}/auth/session`);
    const beforeBody = (await before.json()) as { configured: boolean; authenticated: boolean };
    assert.equal(beforeBody.configured, true);
    assert.equal(beforeBody.authenticated, false);

    const login = await startLogin(baseUrl);
    const params = login.authorizationUrl.searchParams;
    assert.equal(params.get("response_type"), "code");
    assert.equal(params.get("client_id"), provider.clientId);
    assert.equal(params.get("redirect_uri"), "http://127.0.0.1:3801/api/auth/callback");
    assert.equal(params.get("scope"), "openid profile email");
    assert.equal(params.get("code_challenge_method"), "S256");
    assert.match(params.get("code_challenge") ?? "", /^[A-Za-z0-9_-]{43}$/);
    assert.match(login.stateCookie, /^maf_auth_state=/);
    assert.match(login.stateCookieHeader, /Path=\//);
    assert.match(login.stateCookieHeader, /Max-Age=600/);
    assert.match(login.stateCookieHeader, /SameSite=Lax/);
    assert.match(login.stateCookieHeader, /HttpOnly/);
    assert.doesNotMatch(login.stateCookieHeader, /Secure/);

    const authorized = await authorizeAtProvider(login.authorizationUrl);
    assert.equal(authorized.state, login.state);
    assert.notEqual(authorized.code, "");

    const callback = await fetch(
      `${baseUrl}/auth/callback?code=${encodeURIComponent(authorized.code)}&state=${encodeURIComponent(authorized.state)}`,
      { headers: { cookie: login.stateCookie }, redirect: "manual" },
    );
    assert.equal(callback.status, 302);
    assert.equal(callback.headers.get("location"), "http://127.0.0.1:3801/");
    const cookies = callback.headers.getSetCookie();
    const clearedState = cookies.find((cookie) => cookie.startsWith("maf_auth_state="));
    const sessionSetCookie = cookies.find((cookie) => cookie.startsWith("maf_session="));
    assert.ok(clearedState);
    assert.match(clearedState, /Max-Age=0/);
    assert.ok(sessionSetCookie);
    assert.match(sessionSetCookie, /Path=\//);
    assert.match(sessionSetCookie, /Max-Age=60/);
    assert.match(sessionSetCookie, /SameSite=Lax/);
    assert.match(sessionSetCookie, /HttpOnly/);

    const tokenRequest = provider.lastTokenRequest;
    assert.ok(tokenRequest);
    assert.equal(tokenRequest.get("grant_type"), "authorization_code");
    assert.equal(tokenRequest.get("code"), authorized.code);
    assert.equal(tokenRequest.get("client_id"), provider.clientId);
    assert.equal(tokenRequest.get("client_secret"), provider.clientSecret);
    assert.equal(tokenRequest.get("redirect_uri"), "http://127.0.0.1:3801/api/auth/callback");
    const verifier = tokenRequest.get("code_verifier") ?? "";
    assert.equal(codeChallengeFor(verifier), params.get("code_challenge"));

    const cookiePair = sessionSetCookie.split(";")[0] ?? "";
    const sessionResponse = await fetch(`${baseUrl}/auth/session`, { headers: { cookie: cookiePair } });
    const sessionBody = (await sessionResponse.json()) as {
      configured: boolean;
      authenticated: boolean;
      user: { subject: string; email: string; name: string } | null;
      csrfToken: string | null;
      expiresAt: string | null;
    };
    assert.equal(sessionBody.configured, true);
    assert.equal(sessionBody.authenticated, true);
    assert.deepEqual(sessionBody.user, {
      subject: "user-1",
      email: "operator@example.test",
      name: "Test Operator",
      roles: ["operator"],
    });
    assert.ok(sessionBody.expiresAt !== null && Date.parse(sessionBody.expiresAt) > Date.now());
    assert.match(sessionBody.csrfToken ?? "", /^[A-Za-z0-9_-]{43}$/);
    assert.match(sessionResponse.headers.get("cache-control") ?? "", /no-store/);
    await rememberSessionCsrf(baseUrl, cookiePair);

    const logout = await fetch(`${baseUrl}/auth/logout`, { method: "POST", headers: { cookie: cookiePair } });
    assert.equal(logout.status, 200);
    assert.deepEqual(await logout.json(), { authenticated: false });
    const logoutCookie = logout.headers.getSetCookie().find((cookie) => cookie.startsWith("maf_session=")) ?? "";
    assert.match(logoutCookie, /Max-Age=0/);

    const afterLogout = await fetch(`${baseUrl}/auth/session`, { headers: { cookie: cookiePair } });
    const afterLogoutBody = (await afterLogout.json()) as { authenticated: boolean };
    assert.equal(afterLogoutBody.authenticated, false);

    const replay = await fetch(
      `${baseUrl}/auth/callback?code=${encodeURIComponent(authorized.code)}&state=${encodeURIComponent(authorized.state)}`,
      { headers: { cookie: login.stateCookie }, redirect: "manual" },
    );
    assert.equal(replay.status, 400);
    const replayBody = (await replay.json()) as { error: string };
    assert.equal(replayBody.error, "invalid_auth");
  });
});

test("callback without the state cookie is rejected and sets no session", async () => {
  await withAuthServer(async ({ baseUrl, provider }) => {
    assert.ok(provider);
    const login = await startLogin(baseUrl);
    const authorized = await authorizeAtProvider(login.authorizationUrl);

    const response = await fetch(
      `${baseUrl}/auth/callback?code=${encodeURIComponent(authorized.code)}&state=${encodeURIComponent(login.state)}`,
      { redirect: "manual" },
    );
    assert.equal(response.status, 400);
    const body = (await response.json()) as { error: string };
    assert.equal(body.error, "invalid_auth");
    assert.equal(
      response.headers.getSetCookie().some((cookie) => cookie.startsWith("maf_session=")),
      false,
    );
  });
});

test("callback with a different state cookie is rejected", async () => {
  await withAuthServer(async ({ baseUrl, provider }) => {
    assert.ok(provider);
    const login = await startLogin(baseUrl);
    const authorized = await authorizeAtProvider(login.authorizationUrl);

    const response = await fetch(
      `${baseUrl}/auth/callback?code=${encodeURIComponent(authorized.code)}&state=${encodeURIComponent(login.state)}`,
      { headers: { cookie: "maf_auth_state=other-state" }, redirect: "manual" },
    );
    assert.equal(response.status, 400);
  });
});

test("callback returns invalid_auth when the provider reports an error", async () => {
  await withAuthServer(async ({ baseUrl, provider }) => {
    assert.ok(provider);
    const login = await startLogin(baseUrl);

    const response = await fetch(
      `${baseUrl}/auth/callback?error=access_denied&state=${encodeURIComponent(login.state)}`,
      { headers: { cookie: login.stateCookie }, redirect: "manual" },
    );
    assert.equal(response.status, 400);
    const body = (await response.json()) as { error: string };
    assert.equal(body.error, "invalid_auth");
  });
});

test("callback returns auth_failed when the ID token nonce does not match", async () => {
  await withAuthServer(async ({ baseUrl, provider }) => {
    assert.ok(provider);
    provider.nonceOverride = "wrong-nonce";
    const login = await startLogin(baseUrl);
    const authorized = await authorizeAtProvider(login.authorizationUrl);

    const response = await fetch(
      `${baseUrl}/auth/callback?code=${encodeURIComponent(authorized.code)}&state=${encodeURIComponent(login.state)}`,
      { headers: { cookie: login.stateCookie }, redirect: "manual" },
    );
    assert.equal(response.status, 502);
    const body = (await response.json()) as { error: string };
    assert.equal(body.error, "auth_failed");
    assert.equal(
      response.headers.getSetCookie().some((cookie) => cookie.startsWith("maf_session=")),
      false,
    );
  });
});

test("callback returns auth_failed when the token endpoint rejects the code", async () => {
  await withAuthServer(async ({ baseUrl, provider }) => {
    assert.ok(provider);
    provider.tokenStatus = 400;
    const login = await startLogin(baseUrl);
    const authorized = await authorizeAtProvider(login.authorizationUrl);

    const response = await fetch(
      `${baseUrl}/auth/callback?code=${encodeURIComponent(authorized.code)}&state=${encodeURIComponent(login.state)}`,
      { headers: { cookie: login.stateCookie }, redirect: "manual" },
    );
    assert.equal(response.status, 502);
    const body = (await response.json()) as { error: string };
    assert.equal(body.error, "auth_failed");
  });
});

const rawFetch = globalThis.fetch;
const csrfTokens = new Map<string, string>();

globalThis.fetch = (async (input: Parameters<typeof fetch>[0], init?: RequestInit): Promise<Response> => {
  const method = (init?.method ?? "GET").toUpperCase();
  const headers = new Headers(init?.headers);
  const cookie = headers.get("cookie") ?? "";
  if (method !== "GET" && method !== "HEAD" && method !== "OPTIONS" && cookie !== "" && !headers.has("x-csrf-token")) {
    const token = csrfTokens.get(cookie);
    if (token) {
      headers.set("x-csrf-token", token);
      return rawFetch(input, { ...init, headers });
    }
  }
  return rawFetch(input, init);
}) as typeof fetch;

async function rememberSessionCsrf(baseUrl: string, cookie: string): Promise<string> {
  const response = await rawFetch(`${baseUrl}/auth/session`, { headers: { cookie } });
  const body = (await response.json()) as { csrfToken?: string | null };
  const token = body.csrfToken ?? "";
  if (token !== "") {
    csrfTokens.set(cookie, token);
  }
  return token;
}

async function signIn(baseUrl: string): Promise<string> {
  const login = await startLogin(baseUrl);
  const authorized = await authorizeAtProvider(login.authorizationUrl);
  const callback = await fetch(
    `${baseUrl}/auth/callback?code=${encodeURIComponent(authorized.code)}&state=${encodeURIComponent(login.state)}`,
    { headers: { cookie: login.stateCookie }, redirect: "manual" },
  );
  assert.equal(callback.status, 302);
  const setCookie = callback.headers.getSetCookie().find((cookie) => cookie.startsWith("maf_session="));
  assert.ok(setCookie);
  const cookiePair = setCookie.split(";")[0] ?? "";
  await rememberSessionCsrf(baseUrl, cookiePair);
  return cookiePair;
}

test("every API route except /health and the auth routes requires a session when OIDC is configured", async () => {
  await withAuthServer(async ({ baseUrl }) => {
    const health = await fetch(`${baseUrl}/health`);
    assert.equal(health.status, 200);

    const sessionResponse = await fetch(`${baseUrl}/auth/session`);
    assert.equal(sessionResponse.status, 200);

    const login = await fetch(`${baseUrl}/auth/login`, { redirect: "manual" });
    assert.equal(login.status, 302);

    for (const path of ["/projects", "/settings", "/agents", "/llm/status", "/workflows/queue", "/unknown"]) {
      const response = await fetch(`${baseUrl}${path}`);
      const body = (await response.json()) as { error: string };
      assert.equal(response.status, 401, path);
      assert.equal(body.error, "authentication_required", path);
    }

    const create = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Protected Factory", description: "Needs a session." }),
    });
    assert.equal(create.status, 401);

    const bogus = await fetch(`${baseUrl}/projects`, { headers: { cookie: "maf_session=bogus" } });
    assert.equal(bogus.status, 401);

    const cookiePair = await signIn(baseUrl);

    const projects = await fetch(`${baseUrl}/projects`, { headers: { cookie: cookiePair } });
    assert.equal(projects.status, 200);
    const projectsBody = (await projects.json()) as { projects: unknown[] };
    assert.deepEqual(projectsBody.projects, []);

    const created = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json", cookie: cookiePair },
      body: JSON.stringify({ name: "Protected Factory", description: "Needs a session." }),
    });
    assert.equal(created.status, 201);

    const settings = await fetch(`${baseUrl}/settings`, { headers: { cookie: cookiePair } });
    assert.equal(settings.status, 200);

    const logout = await fetch(`${baseUrl}/auth/logout`, { method: "POST", headers: { cookie: cookiePair } });
    assert.equal(logout.status, 200);

    const afterLogout = await fetch(`${baseUrl}/projects`, { headers: { cookie: cookiePair } });
    assert.equal(afterLogout.status, 401);
    const afterLogoutBody = (await afterLogout.json()) as { error: string };
    assert.equal(afterLogoutBody.error, "authentication_required");
  });
});

test("API routes stay open on loopback when OIDC is not configured", async () => {
  await withAuthServer(
    async ({ baseUrl }) => {
      const projects = await fetch(`${baseUrl}/projects`);
      assert.equal(projects.status, 200);

      const settings = await fetch(`${baseUrl}/settings`);
      assert.equal(settings.status, 200);

      const created = await fetch(`${baseUrl}/projects`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: "Local Factory", description: "No OIDC configured." }),
      });
      assert.equal(created.status, 201);

      const session = await fetch(`${baseUrl}/auth/session`);
      const sessionBody = (await session.json()) as { configured: boolean; authenticated: boolean };
      assert.equal(sessionBody.configured, false);
      assert.equal(sessionBody.authenticated, false);
    },
    { configure: false },
  );
});

test("roles claim controls role permissions in the API", async () => {
  await withAuthServer(async ({ baseUrl, provider }) => {
    assert.ok(provider);

    provider.roles = ["viewer"];
    const viewer = await signIn(baseUrl);
    assert.equal((await fetch(`${baseUrl}/projects`, { headers: { cookie: viewer } })).status, 200);
    const viewerCreate = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json", cookie: viewer },
      body: JSON.stringify({ name: "Viewer", description: "No write." }),
    });
    assert.equal(viewerCreate.status, 403);
    const viewerBody = (await viewerCreate.json()) as { error: string; required: string };
    assert.equal(viewerBody.error, "role_required");
    assert.equal(viewerBody.required, "operate");
    assert.equal(
      (await fetch(`${baseUrl}/workflows/any/approve`, { method: "POST", headers: { cookie: viewer } })).status,
      403,
    );

    provider.roles = ["operator"];
    const operator = await signIn(baseUrl);
    const operatorCreate = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json", cookie: operator },
      body: JSON.stringify({ name: "Operator", description: "Create." }),
    });
    assert.equal(operatorCreate.status, 201);
    const operatorApprove = await fetch(`${baseUrl}/workflows/any/approve`, {
      method: "POST",
      headers: { cookie: operator },
    });
    assert.equal(operatorApprove.status, 403);
    assert.equal(
      (await fetch(`${baseUrl}/projects/any/tasks/any/deploy/staging`, { method: "POST", headers: { cookie: operator } }))
        .status,
      403,
    );
    assert.equal(
      (
        await fetch(`${baseUrl}/projects/any/github`, {
          method: "POST",
          headers: { "content-type": "application/json", cookie: operator },
          body: JSON.stringify({ owner: "MaighaInc", name: "repo" }),
        })
      ).status,
      403,
    );

    provider.roles = ["approver"];
    const approver = await signIn(baseUrl);
    assert.equal((await fetch(`${baseUrl}/projects`, { headers: { cookie: approver } })).status, 200);
    assert.equal(
      (await fetch(`${baseUrl}/workflows/any/approve`, { method: "POST", headers: { cookie: approver } })).status,
      404,
    );
    assert.equal(
      (
        await fetch(`${baseUrl}/projects`, {
          method: "POST",
          headers: { "content-type": "application/json", cookie: approver },
          body: JSON.stringify({ name: "Approver", description: "No." }),
        })
      ).status,
      403,
    );
    assert.equal(
      (await fetch(`${baseUrl}/projects/any/tasks/any/deploy/staging`, { method: "POST", headers: { cookie: approver } }))
        .status,
      403,
    );

    provider.roles = ["release-manager"];
    const releaseManager = await signIn(baseUrl);
    assert.equal(
      (await fetch(`${baseUrl}/workflows/any/reject`, { method: "POST", headers: { cookie: releaseManager } })).status,
      404,
    );
    assert.equal(
      (
        await fetch(`${baseUrl}/projects/any/tasks/any/deploy/staging`, {
          method: "POST",
          headers: { cookie: releaseManager },
        })
      ).status,
      404,
    );
    assert.equal(
      (
        await fetch(`${baseUrl}/projects`, {
          method: "POST",
          headers: { "content-type": "application/json", cookie: releaseManager },
          body: JSON.stringify({ name: "Release manager", description: "No." }),
        })
      ).status,
      403,
    );

    provider.roles = ["admin"];
    const administrator = await signIn(baseUrl);
    assert.equal(
      (
        await fetch(`${baseUrl}/projects/any/github`, {
          method: "POST",
          headers: { "content-type": "application/json", cookie: administrator },
          body: JSON.stringify({ owner: "MaighaInc", name: "repo" }),
        })
      ).status,
      404,
    );
    assert.equal(
      (
        await fetch(`${baseUrl}/projects`, {
          method: "POST",
          headers: { "content-type": "application/json", cookie: administrator },
          body: JSON.stringify({ name: "Administrator", description: "Yes." }),
        })
      ).status,
      201,
    );

    provider.roles = undefined;
    const noRoles = await signIn(baseUrl);
    const noRolesSession = await fetch(`${baseUrl}/auth/session`, { headers: { cookie: noRoles } });
    const noRolesSessionBody = (await noRolesSession.json()) as {
      authenticated: boolean;
      user: { roles: string[] };
    };
    assert.equal(noRolesSessionBody.authenticated, true);
    assert.deepEqual(noRolesSessionBody.user.roles, []);
    const noRolesProjects = await fetch(`${baseUrl}/projects`, { headers: { cookie: noRoles } });
    assert.equal(noRolesProjects.status, 403);
    const noRolesBody = (await noRolesProjects.json()) as { error: string };
    assert.equal(noRolesBody.error, "role_required");
  });
});

test("the user who submitted a workflow cannot approve it", async () => {
  await withAuthServer(async ({ baseUrl, provider }) => {
    assert.ok(provider);
    provider.roles = ["admin"];
    provider.subject = "user-admin";
    const admin = await signIn(baseUrl);
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json", cookie: admin },
      body: JSON.stringify({ name: "Two Person", description: "Needs two people." }),
    });
    assert.equal(projectResponse.status, 201);
    const project = (await projectResponse.json()) as { id: string };
    const taskResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks`, {
      method: "POST",
      headers: { "content-type": "application/json", cookie: admin },
      body: JSON.stringify({ title: "Greeting", description: "Show Hello Maigha AI Factory" }),
    });
    assert.equal(taskResponse.status, 201);
    const task = (await taskResponse.json()) as { id: string };
    const workflowResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${task.id}/workflow`, {
      method: "POST",
      headers: { cookie: admin },
    });
    assert.equal(workflowResponse.status, 201);
    const workflow = (await workflowResponse.json()) as { id: string; submittedBy: string };
    assert.equal(workflow.submittedBy, "user-admin");
    for (let step = 0; step < 6; step += 1) {
      const advanced = await fetch(`${baseUrl}/workflows/${workflow.id}/advance`, {
        method: "POST",
        headers: { "content-type": "application/json", cookie: admin },
        body: JSON.stringify({}),
      });
      assert.equal(advanced.status, 200);
    }
    const approval = await fetch(`${baseUrl}/workflows/${workflow.id}/approval`, {
      headers: { cookie: admin },
    });
    const approvalBody = (await approval.json()) as { state: string; approvalStatus: string; submittedBy: string };
    assert.equal(approvalBody.state, "HUMAN_APPROVAL");
    assert.equal(approvalBody.approvalStatus, "pending");
    assert.equal(approvalBody.submittedBy, "user-admin");
    const selfApprove = await fetch(`${baseUrl}/workflows/${workflow.id}/approve`, {
      method: "POST",
      headers: { cookie: admin },
    });
    assert.equal(selfApprove.status, 403);
    const selfApproveBody = (await selfApprove.json()) as { error: string };
    assert.equal(selfApproveBody.error, "separation_of_duties");
    assert.match(selfApprove.headers.get("x-request-id") ?? "", /^[0-9a-f-]{36}$/);
    provider.roles = ["approver"];
    provider.subject = "user-approver";
    const approver = await signIn(baseUrl);

    const invalidReason = await fetch(`${baseUrl}/workflows/${workflow.id}/approve`, {
      method: "POST",
      headers: { "content-type": "application/json", cookie: approver },
      body: JSON.stringify({ reason: 42 }),
    });
    assert.equal(invalidReason.status, 400);
    const invalidReasonBody = (await invalidReason.json()) as { error: string };
    assert.equal(invalidReasonBody.error, "invalid_approval_reason");

    const approve = await fetch(`${baseUrl}/workflows/${workflow.id}/approve`, {
      method: "POST",
      headers: { "content-type": "application/json", cookie: approver, "x-request-id": "req-approval-1" },
      body: JSON.stringify({ reason: "  Looks good to deploy.  " }),
    });
    assert.equal(approve.status, 200);
    assert.equal(approve.headers.get("x-request-id"), "req-approval-1");
    const approvedBody = (await approve.json()) as { approvalStatus: string; submittedBy: string };
    assert.equal(approvedBody.approvalStatus, "approved");
    assert.equal(approvedBody.submittedBy, "user-admin");

    const historyResponse = await fetch(`${baseUrl}/workflows/${workflow.id}/history`, {
      headers: { cookie: approver },
    });
    assert.equal(historyResponse.status, 200);
    const historyBody = (await historyResponse.json()) as {
      events: Array<{
        event: string;
        actorSubject: string;
        actorEmail: string;
        actorRole: string;
        requestId: string;
        sourceIp: string;
        reason: string;
      }>;
    };
    const approvedEvent = historyBody.events.find((event) => event.event === "approved");
    assert.ok(approvedEvent);
    assert.equal(approvedEvent.actorSubject, "user-approver");
    assert.equal(approvedEvent.actorEmail, "operator@example.test");
    assert.equal(approvedEvent.actorRole, "approver");
    assert.equal(approvedEvent.requestId, "req-approval-1");
    assert.equal(approvedEvent.sourceIp, "127.0.0.1");
    assert.equal(approvedEvent.reason, "Looks good to deploy.");
    const createdEvent = historyBody.events.find((event) => event.event === "created");
    assert.ok(createdEvent);
    assert.equal(createdEvent.actorSubject, "user-admin");
    assert.equal(createdEvent.reason, "");
  });
});

test("workflow history records the actor and request id for workflow events", async () => {
  await withAuthServer(async ({ baseUrl, provider }) => {
    assert.ok(provider);
    provider.roles = ["admin"];
    provider.subject = "user-admin";
    const admin = await signIn(baseUrl);

    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json", cookie: admin, "x-request-id": "req-project" },
      body: JSON.stringify({ name: "Audit Factory", description: "Audit history." }),
    });
    assert.equal(projectResponse.status, 201);
    const project = (await projectResponse.json()) as { id: string };

    const taskResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks`, {
      method: "POST",
      headers: { "content-type": "application/json", cookie: admin, "x-request-id": "req-task" },
      body: JSON.stringify({ title: "Greeting", description: "Show Hello Maigha AI Factory" }),
    });
    assert.equal(taskResponse.status, 201);
    const task = (await taskResponse.json()) as { id: string };

    const workflowResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${task.id}/workflow`, {
      method: "POST",
      headers: { cookie: admin, "x-request-id": "req-create" },
    });
    assert.equal(workflowResponse.status, 201);
    const workflow = (await workflowResponse.json()) as { id: string };

    const advanceResponse = await fetch(`${baseUrl}/workflows/${workflow.id}/advance`, {
      method: "POST",
      headers: { "content-type": "application/json", cookie: admin, "x-request-id": "req-advance" },
      body: JSON.stringify({}),
    });
    assert.equal(advanceResponse.status, 200);

    const retryResponse = await fetch(`${baseUrl}/workflows/${workflow.id}/retry`, {
      method: "POST",
      headers: { cookie: admin, "x-request-id": "req-retry" },
    });
    assert.equal(retryResponse.status, 200);

    const historyResponse = await fetch(`${baseUrl}/workflows/${workflow.id}/history`, {
      headers: { cookie: admin },
    });
    assert.equal(historyResponse.status, 200);
    const historyBody = (await historyResponse.json()) as {
      events: Array<{
        event: string;
        actorSubject: string;
        actorEmail: string;
        actorRole: string;
        requestId: string;
        sourceIp: string;
      }>;
    };
    const createdEvent = historyBody.events.find((event) => event.event === "created");
    const advancedEvent = historyBody.events.find((event) => event.event === "advanced");
    const retriedEvent = historyBody.events.find((event) => event.event === "retried");
    assert.ok(createdEvent);
    assert.ok(advancedEvent);
    assert.ok(retriedEvent);
    assert.equal(createdEvent.actorSubject, "user-admin");
    assert.equal(createdEvent.actorEmail, "operator@example.test");
    assert.equal(createdEvent.actorRole, "administrator");
    assert.equal(createdEvent.requestId, "req-create");
    assert.equal(createdEvent.sourceIp, "127.0.0.1");
    assert.equal(advancedEvent.actorSubject, "user-admin");
    assert.equal(advancedEvent.requestId, "req-advance");
    assert.equal(retriedEvent.actorSubject, "user-admin");
    assert.equal(retriedEvent.requestId, "req-retry");
  });
});

test("an expired session is rejected and clears the session cookie", async () => {
  let now = Date.now();
  await withAuthServer(
    async ({ baseUrl }) => {
      const cookie = await signIn(baseUrl);
      const before = await fetch(`${baseUrl}/projects`, { headers: { cookie } });
      assert.equal(before.status, 200);

      now += 60_001;

      const expired = await rawFetch(`${baseUrl}/projects`, { headers: { cookie } });
      assert.equal(expired.status, 401);
      const expiredBody = (await expired.json()) as { error: string };
      assert.equal(expiredBody.error, "authentication_required");
      const cleared = expired.headers.getSetCookie().find((value) => value.startsWith("maf_session=")) ?? "";
      assert.match(cleared, /Max-Age=0/);

      const sessionResponse = await rawFetch(`${baseUrl}/auth/session`, { headers: { cookie } });
      assert.equal(sessionResponse.status, 200);
      assert.deepEqual(await sessionResponse.json(), {
        configured: true,
        authenticated: false,
        user: null,
        csrfToken: null,
        expiresAt: null,
      });

      const logout = await rawFetch(`${baseUrl}/auth/logout`, { method: "POST", headers: { cookie } });
      assert.equal(logout.status, 200);
      assert.deepEqual(await logout.json(), { authenticated: false });
    },
    { now: () => now },
  );
});

test("state-changing requests require the CSRF token and an allowed origin", async () => {
  await withAuthServer(async ({ baseUrl, provider }) => {
    assert.ok(provider);
    provider.roles = ["admin"];
    provider.subject = "user-admin";
    const admin = await signIn(baseUrl);
    const csrfToken = await rememberSessionCsrf(baseUrl, admin);
    assert.match(csrfToken, /^[A-Za-z0-9_-]{43}$/);

    const noToken = await rawFetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json", cookie: admin },
      body: JSON.stringify({ name: "No Token", description: "Blocked." }),
    });
    assert.equal(noToken.status, 403);
    assert.equal(((await noToken.json()) as { error: string }).error, "csrf_token_invalid");

    const wrongToken = await rawFetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json", cookie: admin, "x-csrf-token": "wrong-token" },
      body: JSON.stringify({ name: "Wrong Token", description: "Blocked." }),
    });
    assert.equal(wrongToken.status, 403);
    assert.equal(((await wrongToken.json()) as { error: string }).error, "csrf_token_invalid");

    const evilOrigin = await rawFetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        cookie: admin,
        "x-csrf-token": csrfToken,
        origin: "http://evil.example",
      },
      body: JSON.stringify({ name: "Evil Origin", description: "Blocked." }),
    });
    assert.equal(evilOrigin.status, 403);
    assert.equal(((await evilOrigin.json()) as { error: string }).error, "origin_not_allowed");
    assert.equal(evilOrigin.headers.get("access-control-allow-origin"), null);

    const allowed = await rawFetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        cookie: admin,
        "x-csrf-token": csrfToken,
        origin: "http://127.0.0.1:3801",
      },
      body: JSON.stringify({ name: "Allowed Factory", description: "Origin and token are valid." }),
    });
    assert.equal(allowed.status, 201);
    assert.equal(allowed.headers.get("access-control-allow-origin"), "http://127.0.0.1:3801");
    assert.equal(allowed.headers.get("access-control-allow-credentials"), "true");
    assert.equal(allowed.headers.get("vary"), "Origin");

    const preflight = await rawFetch(`${baseUrl}/projects`, {
      method: "OPTIONS",
      headers: {
        origin: "http://127.0.0.1:3801",
        "access-control-request-method": "POST",
        "access-control-request-headers": "content-type, x-csrf-token",
      },
    });
    assert.equal(preflight.status, 204);
    assert.equal(preflight.headers.get("access-control-allow-origin"), "http://127.0.0.1:3801");
    assert.match(preflight.headers.get("access-control-allow-headers") ?? "", /x-csrf-token/);
    assert.match(preflight.headers.get("access-control-allow-methods") ?? "", /POST/);

    const preflightEvil = await rawFetch(`${baseUrl}/projects`, {
      method: "OPTIONS",
      headers: { origin: "http://evil.example" },
    });
    assert.equal(preflightEvil.status, 403);
    assert.equal(preflightEvil.headers.get("access-control-allow-origin"), null);

    const readEvil = await rawFetch(`${baseUrl}/projects`, {
      headers: { cookie: admin, origin: "http://evil.example" },
    });
    assert.equal(readEvil.status, 200);
    assert.equal(readEvil.headers.get("access-control-allow-origin"), null);

    const readAllowed = await rawFetch(`${baseUrl}/projects`, {
      headers: { cookie: admin, origin: "http://127.0.0.1:3801" },
    });
    assert.equal(readAllowed.status, 200);
    assert.equal(readAllowed.headers.get("access-control-allow-origin"), "http://127.0.0.1:3801");

    const logoutNoToken = await rawFetch(`${baseUrl}/auth/logout`, {
      method: "POST",
      headers: { cookie: admin },
    });
    assert.equal(logoutNoToken.status, 403);
    assert.equal(((await logoutNoToken.json()) as { error: string }).error, "csrf_token_invalid");
    const stillSignedIn = await rawFetch(`${baseUrl}/projects`, { headers: { cookie: admin } });
    assert.equal(stillSignedIn.status, 200);

    const logout = await rawFetch(`${baseUrl}/auth/logout`, {
      method: "POST",
      headers: { cookie: admin, "x-csrf-token": csrfToken, origin: "http://127.0.0.1:3801" },
    });
    assert.equal(logout.status, 200);
    const cleared = logout.headers.getSetCookie().find((cookie) => cookie.startsWith("maf_session=")) ?? "";
    assert.match(cleared, /Max-Age=0/);

    const afterLogout = await rawFetch(`${baseUrl}/projects`, { headers: { cookie: admin } });
    assert.equal(afterLogout.status, 401);
    assert.equal(((await afterLogout.json()) as { error: string }).error, "authentication_required");
  });
});
