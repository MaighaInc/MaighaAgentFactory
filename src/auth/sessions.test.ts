import assert from "node:assert/strict";
import test from "node:test";
import { csrfTokenValid, parseCookies, serializeCookie, SessionStore } from "./sessions.js";

test("serializeCookie writes the session cookie attributes", () => {
  const cookie = serializeCookie("maf_session", "abc123", { maxAgeSeconds: 28800 });
  assert.equal(cookie, "maf_session=abc123; Path=/; Max-Age=28800; SameSite=Lax; HttpOnly");
});

test("serializeCookie adds Secure when asked and clears with Max-Age zero", () => {
  assert.equal(
    serializeCookie("maf_session", "", { maxAgeSeconds: 0, secure: true }),
    "maf_session=; Path=/; Max-Age=0; SameSite=Lax; HttpOnly; Secure",
  );
});

test("parseCookies reads cookie pairs and skips malformed parts", () => {
  const cookies = parseCookies("maf_session=abc; maf_auth_state=def; broken; other=1=2");
  assert.deepEqual(cookies, { maf_session: "abc", maf_auth_state: "def", other: "1=2" });
  assert.deepEqual(parseCookies(undefined), {});
});

test("SessionStore creates, reads, and destroys sessions", () => {
  let now = 1_000;
  const store = new SessionStore(60_000, () => now);
  const session = store.create({ subject: "user-1", email: "operator@example.test", name: "Test Operator", roles: ["viewer"] });

  assert.equal(session.expiresAt, 61_000);
  assert.equal(store.get(session.id)?.user.email, "operator@example.test");
  assert.equal(store.count, 1);

  store.destroy(session.id);
  assert.equal(store.get(session.id), null);
  assert.equal(store.count, 0);
});

test("csrfTokenValid compares the expected and provided CSRF tokens", () => {
  assert.equal(csrfTokenValid("token-abc", "token-abc"), true);
  assert.equal(csrfTokenValid("token-abc", ["token-abc"]), true);
  assert.equal(csrfTokenValid("token-abc", "token-abd"), false);
  assert.equal(csrfTokenValid("token-abc", "token"), false);
  assert.equal(csrfTokenValid("token-abc", ""), false);
  assert.equal(csrfTokenValid("token-abc", undefined), false);
  assert.equal(csrfTokenValid("", ""), false);
});

test("SessionStore creates a unique CSRF token for each session", () => {
  const store = new SessionStore(60_000);
  const first = store.create({ subject: "user-1", email: "", name: "", roles: [] });
  const second = store.create({ subject: "user-1", email: "", name: "", roles: [] });
  assert.match(first.csrfToken, /^[A-Za-z0-9_-]{43}$/);
  assert.notEqual(first.csrfToken, second.csrfToken);
  assert.notEqual(first.csrfToken, first.id);
});

test("SessionStore expires sessions after the time to live", () => {
  let now = 1_000;
  const store = new SessionStore(60_000, () => now);
  const session = store.create({ subject: "user-1", email: "", name: "", roles: [] });

  now = 60_999;
  assert.notEqual(store.get(session.id), null);
  now = 61_000;
  assert.equal(store.get(session.id), null);
  assert.equal(store.count, 0);
});
