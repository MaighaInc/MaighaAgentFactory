import assert from "node:assert/strict";
import test from "node:test";
import {
  formatWorkflowTimeoutFlag,
  formatWorkflowTimeoutState,
  parseWorkflowTimeout,
  remainingWorkflowTimeoutMs,
} from "./workflowTimeout";

const active = {
  workflowId: "workflow-1",
  state: "TASK_CREATED",
  stageStartedAt: "2026-12-10T18:00:00.000Z",
  timedOut: false,
  humanInterventionRequired: false,
  elapsedMs: 1200,
  timeoutMs: 300000,
};

test("parseWorkflowTimeout reads a stage that is still within the timeout", () => {
  const status = parseWorkflowTimeout(active);
  assert.equal(status.timedOut, false);
  assert.equal(status.elapsedMs, 1200);
  assert.equal(formatWorkflowTimeoutState(status.timedOut), "Within timeout");
  assert.equal(remainingWorkflowTimeoutMs(status), 298800);
});

test("parseWorkflowTimeout reads a timed-out stage", () => {
  const status = parseWorkflowTimeout({
    ...active,
    timedOut: true,
    humanInterventionRequired: true,
    elapsedMs: 300000,
  });
  assert.equal(status.humanInterventionRequired, true);
  assert.equal(formatWorkflowTimeoutState(status.timedOut), "Timed out");
  assert.equal(formatWorkflowTimeoutFlag(status.timedOut), "Yes");
  assert.equal(remainingWorkflowTimeoutMs(status), 0);
});

test("remainingWorkflowTimeoutMs stays at zero after the timeout", () => {
  const status = parseWorkflowTimeout({ ...active, elapsedMs: 300500, timeoutMs: 300000, timedOut: true });
  assert.equal(remainingWorkflowTimeoutMs(status), 0);
  assert.equal(formatWorkflowTimeoutFlag(false), "No");
});

test("parseWorkflowTimeout rejects an invalid payload", () => {
  assert.throws(() => parseWorkflowTimeout({ workflowId: "workflow-1" }), /invalid/);
});

test("parseWorkflowTimeout rejects a negative elapsed time", () => {
  assert.throws(() => parseWorkflowTimeout({ ...active, elapsedMs: -1 }), /invalid/);
});
