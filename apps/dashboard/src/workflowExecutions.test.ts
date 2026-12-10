import assert from "node:assert/strict";
import test from "node:test";
import {
  formatRunningExecutionCount,
  parseWorkflowExecutions,
  toWorkflowExecution,
} from "./workflowExecutions";

test("parseWorkflowExecutions reads running workflow ids", () => {
  assert.deepEqual(parseWorkflowExecutions({ workflowIds: ["workflow-1", "workflow-2"] }), [
    "workflow-1",
    "workflow-2",
  ]);
});

test("parseWorkflowExecutions accepts an empty running list", () => {
  assert.deepEqual(parseWorkflowExecutions({ workflowIds: [] }), []);
});

test("formatRunningExecutionCount describes idle and running executions", () => {
  assert.equal(formatRunningExecutionCount(0), "No workflow executions are running.");
  assert.equal(formatRunningExecutionCount(1), "1 workflow execution is running.");
  assert.equal(formatRunningExecutionCount(2), "2 workflow executions are running.");
});

test("toWorkflowExecution keeps the running workflow identity and state", () => {
  const execution = toWorkflowExecution({
    id: "workflow-1",
    projectId: "project-1",
    taskId: "task-1",
    state: "DOCKER_BUILD",
    retryCount: 0,
    humanInterventionRequired: false,
    timedOut: false,
    approvalStatus: "none",
    createdAt: "2026-12-10T18:20:00.000Z",
    updatedAt: "2026-12-10T18:20:01.000Z",
  });
  assert.equal(execution.workflowId, "workflow-1");
  assert.equal(execution.state, "DOCKER_BUILD");
  assert.equal(execution.projectId, "project-1");
});

test("parseWorkflowExecutions rejects an invalid payload", () => {
  assert.throws(() => parseWorkflowExecutions({ workflowIds: [""] }), /invalid/);
  assert.throws(() => parseWorkflowExecutions({}), /invalid/);
});
