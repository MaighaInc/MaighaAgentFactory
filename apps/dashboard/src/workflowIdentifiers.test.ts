import assert from "node:assert/strict";
import test from "node:test";
import { formatWorkflowIdentifiersStatus, parseWorkflowIdentifiersStatus } from "./workflowIdentifiers";

const workflow = {
  id: "workflow-1",
  projectId: "project-1",
  taskId: "task-1",
  state: "TASK_CREATED",
  retryCount: 0,
  humanInterventionRequired: false,
  timedOut: false,
  approvalStatus: "none",
  createdAt: "2026-12-11T00:36:00.000Z",
  updatedAt: "2026-12-11T00:36:00.000Z",
};

test("parseWorkflowIdentifiersStatus reads a created workflow project and task", () => {
  const status = parseWorkflowIdentifiersStatus(workflow);
  assert.equal(status.workflowId, "workflow-1");
  assert.equal(status.projectId, "project-1");
  assert.equal(status.taskId, "task-1");
  assert.equal(status.state, "TASK_CREATED");
  assert.equal(formatWorkflowIdentifiersStatus(status.approvalStatus), "Not requested");
});

test("parseWorkflowIdentifiersStatus keeps project and task identifiers after the workflow advances", () => {
  const advanced = parseWorkflowIdentifiersStatus({
    ...workflow,
    state: "ARCHITECTURE",
  });
  const pending = parseWorkflowIdentifiersStatus({
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "pending",
  });
  assert.equal(advanced.projectId, "project-1");
  assert.equal(advanced.taskId, "task-1");
  assert.equal(advanced.state, "ARCHITECTURE");
  assert.equal(pending.projectId, "project-1");
  assert.equal(pending.taskId, "task-1");
  assert.equal(formatWorkflowIdentifiersStatus(pending.approvalStatus), "Pending");
});

test("parseWorkflowIdentifiersStatus reads approved, completed, and rejected workflows", () => {
  const approved = parseWorkflowIdentifiersStatus({
    ...workflow,
    id: "workflow-2",
    projectId: "project-2",
    taskId: "task-2",
    state: "HUMAN_APPROVAL",
    approvalStatus: "approved",
  });
  const completed = parseWorkflowIdentifiersStatus({
    ...workflow,
    state: "COMPLETED",
    approvalStatus: "approved",
  });
  const rejected = parseWorkflowIdentifiersStatus({
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "rejected",
  });
  assert.equal(approved.workflowId, "workflow-2");
  assert.equal(approved.projectId, "project-2");
  assert.equal(approved.taskId, "task-2");
  assert.equal(formatWorkflowIdentifiersStatus(approved.approvalStatus), "Approved");
  assert.equal(completed.projectId, "project-1");
  assert.equal(completed.taskId, "task-1");
  assert.equal(completed.state, "COMPLETED");
  assert.equal(formatWorkflowIdentifiersStatus(completed.approvalStatus), "Approved");
  assert.equal(formatWorkflowIdentifiersStatus(rejected.approvalStatus), "Rejected");
});

test("parseWorkflowIdentifiersStatus rejects an invalid payload", () => {
  assert.throws(() => parseWorkflowIdentifiersStatus({ id: "workflow-1" }), /invalid/);
});
