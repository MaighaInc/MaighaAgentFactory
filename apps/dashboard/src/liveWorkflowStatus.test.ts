import assert from "node:assert/strict";
import test from "node:test";
import {
  formatLiveExecutionState,
  liveWorkflowSummary,
  parseLiveConcurrency,
  parseRunningWorkflowIds,
  workflowIsRunning,
} from "./liveWorkflowStatus";

test("parseLiveConcurrency accepts concurrency status", () => {
  const status = parseLiveConcurrency({
    maxConcurrent: 2,
    running: 1,
    available: 1,
    workflowIds: ["workflow-1"],
  });
  assert.equal(status.maxConcurrent, 2);
  assert.equal(status.running, 1);
  assert.deepEqual(status.workflowIds, ["workflow-1"]);
});

test("parseLiveConcurrency rejects an invalid status", () => {
  assert.throws(() => parseLiveConcurrency({ running: 1 }), /invalid/);
});

test("parseRunningWorkflowIds accepts running workflow ids", () => {
  assert.deepEqual(parseRunningWorkflowIds({ workflowIds: ["workflow-1", "workflow-2"] }), [
    "workflow-1",
    "workflow-2",
  ]);
});

test("parseRunningWorkflowIds rejects an invalid collection", () => {
  assert.throws(() => parseRunningWorkflowIds({ workflowIds: [1] }), /invalid/);
});

test("workflowIsRunning reports whether a workflow is in the running list", () => {
  assert.equal(workflowIsRunning("workflow-1", ["workflow-1"]), true);
  assert.equal(workflowIsRunning("workflow-2", ["workflow-1"]), false);
});

test("formatLiveExecutionState labels running and idle workflows", () => {
  assert.equal(formatLiveExecutionState(true), "Running");
  assert.equal(formatLiveExecutionState(false), "Idle");
});

test("liveWorkflowSummary describes idle and running workflows", () => {
  assert.equal(
    liveWorkflowSummary({
      concurrency: { maxConcurrent: 2, running: 0, available: 2, workflowIds: [] },
      runningWorkflows: [],
    }),
    "No workflows are running.",
  );
  assert.equal(
    liveWorkflowSummary({
      concurrency: { maxConcurrent: 2, running: 1, available: 1, workflowIds: ["workflow-1"] },
      runningWorkflows: [
        {
          id: "workflow-1",
          projectId: "project-1",
          taskId: "task-1",
          state: "DEVELOPMENT",
          retryCount: 0,
          humanInterventionRequired: false,
          timedOut: false,
          approvalStatus: "none",
          createdAt: "2026-12-10T07:00:00.000Z",
          updatedAt: "2026-12-10T07:00:00.000Z",
        },
      ],
    }),
    "1 workflow is running.",
  );
});
