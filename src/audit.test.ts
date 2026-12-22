import assert from "node:assert/strict";
import type { IncomingMessage } from "node:http";
import test from "node:test";
import { actorRoleFor, requestIdFor, sourceIpFor } from "./audit.js";

function fakeRequest(headers: Record<string, string>, remoteAddress: string): IncomingMessage {
  return { headers, socket: { remoteAddress } } as unknown as IncomingMessage;
}

test("requestIdFor keeps a valid x-request-id header", () => {
  assert.equal(requestIdFor(fakeRequest({ "x-request-id": "req-123" }, "127.0.0.1")), "req-123");
});

test("requestIdFor generates an id when the header is missing or unsafe", () => {
  const missing = requestIdFor(fakeRequest({}, "127.0.0.1"));
  assert.match(missing, /^[0-9a-f-]{36}$/);
  const unsafe = requestIdFor(fakeRequest({ "x-request-id": "bad id with spaces" }, "127.0.0.1"));
  assert.match(unsafe, /^[0-9a-f-]{36}$/);
});

test("sourceIpFor removes the IPv4-mapped IPv6 prefix", () => {
  assert.equal(sourceIpFor(fakeRequest({}, "::ffff:127.0.0.1")), "127.0.0.1");
  assert.equal(sourceIpFor(fakeRequest({}, "127.0.0.1")), "127.0.0.1");
});

test("actorRoleFor joins the session roles", () => {
  assert.equal(actorRoleFor(["approver", "release_manager"]), "approver,release_manager");
  assert.equal(actorRoleFor([]), "");
});
