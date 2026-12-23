import assert from "node:assert/strict";
import test from "node:test";
import {
  apiFetch,
  currentCsrfToken,
  fetchDashboardSession,
  logoutDashboard,
  parseAuthSession,
  permissionSummary,
  permissionsForRoles,
  sessionPermissions,
  setCsrfToken,
  type DashboardSession,
} from "./auth";

const signedIn = {
  configured: true,
  authenticated: true,
  user: {
    subject: "user-1",
    email: "operator@example.test",
    name: "Test Operator",
    roles: ["approver"],
  },
  csrfToken: "csrf-token-1",
  expiresAt: "2026-12-22T12:00:00.000Z",
};

test("parseAuthSession accepts a signed-in session and a signed-out session", () => {
  const session = parseAuthSession(signedIn);
  assert.equal(session.configured, true);
  assert.equal(session.authenticated, true);
  assert.equal(session.user?.subject, "user-1");
  assert.deepEqual(session.user?.roles, ["approver"]);
  assert.equal(session.csrfToken, "csrf-token-1");
  assert.equal(session.expiresAt, "2026-12-22T12:00:00.000Z");

  const signedOut = parseAuthSession({ configured: true, authenticated: false, user: null, csrfToken: null, expiresAt: null });
  assert.equal(signedOut.authenticated, false);
  assert.equal(signedOut.user, null);
  assert.equal(signedOut.csrfToken, null);
});

test("parseAuthSession rejects an invalid session response", () => {
  assert.throws(() => parseAuthSession(null), /invalid/);
  assert.throws(() => parseAuthSession({ configured: true }), /invalid/);
  assert.throws(
    () => parseAuthSession({ ...signedIn, user: { subject: "", email: "", name: "", roles: [] } }),
    /invalid/,
  );
  assert.throws(() => parseAuthSession({ ...signedIn, user: { ...signedIn.user, roles: "approver" } }), /invalid/);
});

test("permissionsForRoles maps roles to the server permission matrix", () => {
  assert.deepEqual(permissionsForRoles(["viewer"]), ["read"]);
  assert.deepEqual(permissionsForRoles(["operator"]), ["read", "operate"]);
  assert.deepEqual(permissionsForRoles(["approver"]), ["read", "approve"]);
  assert.deepEqual(permissionsForRoles(["release-manager"]), ["read", "approve", "release"]);
  assert.deepEqual(permissionsForRoles(["admin"]), ["read", "operate", "approve", "release", "admin"]);
  assert.deepEqual(permissionsForRoles([]), []);
  assert.deepEqual(permissionsForRoles(["unknown"]), []);
  assert.equal(permissionSummary(permissionsForRoles(["operator"])), "Read, Operate");
  assert.equal(permissionSummary([]), "No actions allowed");
});

test("sessionPermissions keeps local mode open and signs out with no permissions", () => {
  const local: DashboardSession = {
    configured: false,
    authenticated: false,
    user: null,
    csrfToken: null,
    expiresAt: null,
  };
  assert.deepEqual(sessionPermissions(local), ["read", "operate", "approve", "release", "admin"]);

  const signedOut = parseAuthSession({ configured: true, authenticated: false, user: null, csrfToken: null, expiresAt: null });
  assert.deepEqual(sessionPermissions(signedOut), []);

  const approver = parseAuthSession(signedIn);
  assert.deepEqual(sessionPermissions(approver), ["read", "approve"]);
});

test("apiFetch adds the CSRF token to state-changing requests only", async () => {
  const originalFetch = globalThis.fetch;
  const calls: Array<{ url: string; init: RequestInit }> = [];
  globalThis.fetch = (async (url: Parameters<typeof fetch>[0], init?: RequestInit) => {
    calls.push({ url: String(url), init: init ?? {} });
    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  }) as typeof fetch;

  try {
    setCsrfToken("csrf-token-1");
    await apiFetch("/api/workflows/1/approve", { method: "POST" });
    await apiFetch("/api/projects", { method: "PATCH", headers: { "x-csrf-token": "explicit" } });
    await apiFetch("/api/projects");

    const postHeaders = new Headers(calls[0]?.init.headers);
    assert.equal(postHeaders.get("x-csrf-token"), "csrf-token-1");
    assert.equal(calls[0]?.init.credentials, "same-origin");

    const patchHeaders = new Headers(calls[1]?.init.headers);
    assert.equal(patchHeaders.get("x-csrf-token"), "explicit");

    const getHeaders = new Headers(calls[2]?.init.headers);
    assert.equal(getHeaders.get("x-csrf-token"), null);

    setCsrfToken(null);
    await apiFetch("/api/projects", { method: "POST" });
    const noTokenHeaders = new Headers(calls[3]?.init.headers);
    assert.equal(noTokenHeaders.get("x-csrf-token"), null);
  } finally {
    setCsrfToken(null);
    globalThis.fetch = originalFetch;
  }
});

test("fetchDashboardSession stores the CSRF token and logoutDashboard clears it", async () => {
  const originalFetch = globalThis.fetch;
  const calls: Array<{ url: string; init: RequestInit }> = [];
  globalThis.fetch = (async (url: Parameters<typeof fetch>[0], init?: RequestInit) => {
    calls.push({ url: String(url), init: init ?? {} });
    if (String(url) === "/api/auth/session") {
      return new Response(JSON.stringify(signedIn), { status: 200 });
    }
    return new Response(JSON.stringify({ authenticated: false }), { status: 200 });
  }) as typeof fetch;

  try {
    setCsrfToken(null);
    const session = await fetchDashboardSession();
    assert.equal(session.authenticated, true);
    assert.equal(currentCsrfToken(), "csrf-token-1");

    await logoutDashboard();
    const logoutCall = calls.find((call) => call.url === "/api/auth/logout");
    assert.ok(logoutCall);
    assert.equal(logoutCall.init.method, "POST");
    assert.equal(new Headers(logoutCall.init.headers).get("x-csrf-token"), "csrf-token-1");
    assert.equal(currentCsrfToken(), null);
  } finally {
    setCsrfToken(null);
    globalThis.fetch = originalFetch;
  }
});
