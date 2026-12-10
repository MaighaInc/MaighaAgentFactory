import assert from "node:assert/strict";
import test from "node:test";
import { workflowTimeoutStatus } from "./timeouts.js";

test("workflowTimeoutStatus reports a stage that is still within the timeout", () => {
  const started = "2026-12-10T08:00:00.000Z";
  const status = workflowTimeoutStatus(started, Date.parse(started) + 20, 50);
  assert.equal(status.timedOut, false);
  assert.equal(status.elapsedMs, 20);
  assert.equal(status.timeoutMs, 50);
});

test("workflowTimeoutStatus reports a stage that exceeded the timeout", () => {
  const started = "2026-12-10T08:00:00.000Z";
  const status = workflowTimeoutStatus(started, Date.parse(started) + 50, 50);
  assert.equal(status.timedOut, true);
  assert.equal(status.elapsedMs, 50);
});
