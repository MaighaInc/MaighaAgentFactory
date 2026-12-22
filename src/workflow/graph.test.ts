import assert from "node:assert/strict";
import test from "node:test";
import { createWorkflowGraph, routeWorkflowGraph, workflowGraphNodeNames } from "./graph.js";
import type { WorkflowExecutionContext } from "./stages.js";
import type { WorkflowState } from "./states.js";

function contextFor(state: WorkflowState, result?: WorkflowExecutionContext["result"]): WorkflowExecutionContext {
  return {
    projects: {} as WorkflowExecutionContext["projects"],
    config: {} as WorkflowExecutionContext["config"],
    project: {} as WorkflowExecutionContext["project"],
    task: {} as WorkflowExecutionContext["task"],
    provider: {} as WorkflowExecutionContext["provider"],
    steps: [],
    workflow: {
      id: "workflow-1",
      projectId: "project-1",
      taskId: "task-1",
      state,
      retryCount: 0,
      humanInterventionRequired: false,
      stageStartedAt: "2026-12-10T00:00:00.000Z",
      timedOut: false,
      approvalStatus: "pending",
      submittedBy: "user-1",
      createdAt: "2026-12-10T00:00:00.000Z",
      updatedAt: "2026-12-10T00:00:00.000Z",
    },
    result,
    missing: false,
  };
}

test("workflow graph is compiled from LangGraph stage nodes", () => {
  const graph = createWorkflowGraph();
  assert.equal(typeof graph.invoke, "function");
  assert.deepEqual([...workflowGraphNodeNames], [
    "prepare",
    "architecture",
    "development",
    "testing",
    "docker_build",
    "container_test",
    "human_approval",
    "deployment",
    "finish",
  ]);
});

test("workflow graph routes each stage from the current workflow state", () => {
  assert.equal(routeWorkflowGraph({ context: contextFor("ARCHITECTURE") }), "architecture");
  assert.equal(routeWorkflowGraph({ context: contextFor("DEVELOPMENT") }), "development");
  assert.equal(routeWorkflowGraph({ context: contextFor("TESTING") }), "testing");
  assert.equal(routeWorkflowGraph({ context: contextFor("DOCKER_BUILD") }), "docker_build");
  assert.equal(routeWorkflowGraph({ context: contextFor("CONTAINER_TEST") }), "container_test");
  assert.equal(routeWorkflowGraph({ context: contextFor("HUMAN_APPROVAL") }), "human_approval");
  assert.equal(routeWorkflowGraph({ context: contextFor("DEPLOYMENT") }), "deployment");
  assert.equal(routeWorkflowGraph({ context: contextFor("COMPLETED") }), "finish");
});

test("workflow graph stops routing when execution is waiting or failed", () => {
  const waiting = contextFor("HUMAN_APPROVAL", {
    workflow: contextFor("HUMAN_APPROVAL").workflow,
    status: "waiting_for_approval",
    steps: [],
    error: null,
  });
  const failed = contextFor("TESTING", {
    workflow: contextFor("TESTING").workflow,
    status: "failed",
    steps: [],
    error: "QA did not pass after the repair limit.",
  });
  assert.equal(routeWorkflowGraph({ context: waiting }), "finish");
  assert.equal(routeWorkflowGraph({ context: failed }), "finish");
});
