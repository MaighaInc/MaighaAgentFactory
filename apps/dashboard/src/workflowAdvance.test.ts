import assert from "node:assert/strict";
import test from "node:test";
import {
  formatWorkflowAdvanceFlag,
  formatWorkflowAdvanceState,
  parseAdvancedWorkflow,
  toWorkflowAdvanceStatus,
} from "./workflowAdvance";

const sample = {
  id: "workflow-1",
  projectId: "project-1",
  taskId: "task-1",
  state: "TASK_CREATED" as const,
  retryCount: 0,
  humanInterventionRequired: false,
  timedOut: false,
  approvalStatus: "none",
  createdAt: "2026-12-10T18:50:00.000Z",
  updatedAt: "2026-12-10T18:50:00.000Z",
};

test("toWorkflowAdvanceStatus shows the next state for a created workflow", () => {
  const status = toWorkflowAdvanceStatus(sample, {
    workflowId: "workflow-1",
    state: "TASK_CREATED",
    dependsOn: null,
    nextState: "ARCHITECTURE",
  });
  assert.equal(status.state, "TASK_CREATED");
  assert.equal(status.nextState, "ARCHITECTURE");
  assert.equal(status.canAdvance, true);
  assert.equal(formatWorkflowAdvanceFlag(status.canAdvance), "Yes");
  assert.equal(formatWorkflowAdvanceState(status.nextState), "ARCHITECTURE");
});

test("toWorkflowAdvanceStatus shows a completed workflow that cannot advance", () => {
  const status = toWorkflowAdvanceStatus(
    { ...sample, state: "COMPLETED", approvalStatus: "approved" },
    {
      workflowId: "workflow-1",
      state: "COMPLETED",
      dependsOn: "DEPLOYMENT",
      nextState: null,
    },
  );
  assert.equal(status.canAdvance, false);
  assert.equal(formatWorkflowAdvanceFlag(status.canAdvance), "No");
  assert.equal(formatWorkflowAdvanceState(status.nextState), "None");
});

test("parseAdvancedWorkflow reads the workflow after it advances", () => {
  const workflow = parseAdvancedWorkflow({ ...sample, state: "ARCHITECTURE" });
  assert.equal(workflow.state, "ARCHITECTURE");
  assert.equal(workflow.id, "workflow-1");
});

test("parseAdvancedWorkflow rejects an invalid payload", () => {
  assert.throws(() => parseAdvancedWorkflow({ id: "workflow-1" }), /invalid/);
});

test("formatWorkflowAdvanceFlag labels yes and no", () => {
  assert.equal(formatWorkflowAdvanceFlag(true), "Yes");
  assert.equal(formatWorkflowAdvanceFlag(false), "No");
});
