import assert from "node:assert/strict";
import test from "node:test";
import { parseWorkflow, workflowProgress } from "./workflows";

const sample = {
  id: "workflow-1",
  projectId: "project-1",
  taskId: "task-1",
  state: "ARCHITECTURE",
  retryCount: 0,
  humanInterventionRequired: false,
  timedOut: false,
  approvalStatus: "none",
  createdAt: "2026-12-10T07:00:00.000Z",
  updatedAt: "2026-12-10T07:00:00.000Z",
};

test("parseWorkflow accepts a workflow record", () => {
  const workflow = parseWorkflow(sample);
  assert.equal(workflow.state, "ARCHITECTURE");
  assert.equal(workflow.approvalStatus, "none");
});

test("parseWorkflow rejects an invalid workflow", () => {
  assert.throws(() => parseWorkflow({ id: "workflow-1" }), /invalid/);
});

test("workflowProgress reports the current stage position", () => {
  assert.deepEqual(workflowProgress("TASK_CREATED"), {
    currentIndex: 0,
    total: 9,
    percent: 0,
  });
  assert.deepEqual(workflowProgress("COMPLETED"), {
    currentIndex: 8,
    total: 9,
    percent: 100,
  });
  assert.equal(workflowProgress("HUMAN_APPROVAL").percent, 75);
});
