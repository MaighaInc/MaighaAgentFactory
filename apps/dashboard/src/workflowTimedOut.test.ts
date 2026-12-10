import assert from "node:assert/strict";
import test from "node:test";
import {
  formatWorkflowTimedOutDuration,
  formatWorkflowTimedOutFlag,
  formatWorkflowTimedOutState,
  parseWorkflowTimedOutStatus,
} from "./workflowTimedOut";

const sample = {
  workflowId: "workflow-1",
  state: "TASK_CREATED",
  stageStartedAt: "2026-12-10T19:20:00.000Z",
  timedOut: false,
  humanInterventionRequired: false,
  elapsedMs: 1200,
  timeoutMs: 15000,
};

test("parseWorkflowTimedOutStatus reads a workflow that has not timed out", () => {
  const status = parseWorkflowTimedOutStatus(sample);
  assert.equal(status.workflowId, "workflow-1");
  assert.equal(status.timedOut, false);
  assert.equal(formatWorkflowTimedOutState(status.timedOut), "Not timed out");
  assert.equal(formatWorkflowTimedOutFlag(status.timedOut), "No");
  assert.equal(formatWorkflowTimedOutDuration(status.elapsedMs), "1200 ms");
});

test("parseWorkflowTimedOutStatus reads a workflow that has timed out", () => {
  const status = parseWorkflowTimedOutStatus({
    ...sample,
    state: "ARCHITECTURE",
    timedOut: true,
    humanInterventionRequired: true,
    elapsedMs: 16427,
  });
  assert.equal(status.state, "ARCHITECTURE");
  assert.equal(status.timedOut, true);
  assert.equal(status.humanInterventionRequired, true);
  assert.equal(formatWorkflowTimedOutState(status.timedOut), "Timed out");
  assert.equal(formatWorkflowTimedOutFlag(status.timedOut), "Yes");
  assert.equal(formatWorkflowTimedOutFlag(status.humanInterventionRequired), "Yes");
});

test("parseWorkflowTimedOutStatus reads a completed workflow that has not timed out", () => {
  const status = parseWorkflowTimedOutStatus({
    ...sample,
    state: "COMPLETED",
    timedOut: false,
    elapsedMs: 4000,
    timeoutMs: 300000,
  });
  assert.equal(status.state, "COMPLETED");
  assert.equal(formatWorkflowTimedOutState(false), "Not timed out");
  assert.equal(formatWorkflowTimedOutDuration(status.timeoutMs), "300000 ms");
});

test("parseWorkflowTimedOutStatus rejects an invalid payload", () => {
  assert.throws(() => parseWorkflowTimedOutStatus({ workflowId: "workflow-1" }), /invalid/);
  assert.throws(() => parseWorkflowTimedOutStatus({ ...sample, elapsedMs: -1 }), /invalid/);
});
