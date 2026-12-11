import assert from "node:assert/strict";
import test from "node:test";
import {
  formatWorkflowUpdatedStatus,
  formatWorkflowUpdatedTime,
  parseWorkflowUpdatedStatus,
} from "./workflowUpdated";

const workflow = {
  id: "workflow-1",
  projectId: "project-1",
  taskId: "task-1",
  state: "TASK_CREATED",
  retryCount: 0,
  humanInterventionRequired: false,
  timedOut: false,
  approvalStatus: "none",
  createdAt: "2026-12-10T23:47:00.000Z",
  updatedAt: "2026-12-10T23:47:00.000Z",
};

test("parseWorkflowUpdatedStatus reads a newly created workflow update time", () => {
  const status = parseWorkflowUpdatedStatus(workflow);
  assert.equal(status.workflowId, "workflow-1");
  assert.equal(status.projectId, "project-1");
  assert.equal(status.taskId, "task-1");
  assert.equal(status.state, "TASK_CREATED");
  assert.equal(status.updatedAt, "2026-12-10T23:47:00.000Z");
  assert.equal(formatWorkflowUpdatedTime(status.updatedAt), "2026-12-10T23:47:00.000Z");
  assert.equal(formatWorkflowUpdatedStatus(status.approvalStatus), "Not requested");
});

test("parseWorkflowUpdatedStatus reads the later update time after the workflow advances", () => {
  const advanced = parseWorkflowUpdatedStatus({
    ...workflow,
    state: "ARCHITECTURE",
    updatedAt: "2026-12-10T23:48:00.000Z",
  });
  const pending = parseWorkflowUpdatedStatus({
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "pending",
    updatedAt: "2026-12-10T23:49:00.000Z",
  });
  assert.equal(advanced.state, "ARCHITECTURE");
  assert.equal(advanced.createdAt, "2026-12-10T23:47:00.000Z");
  assert.equal(advanced.updatedAt, "2026-12-10T23:48:00.000Z");
  assert.equal(formatWorkflowUpdatedTime(advanced.updatedAt), "2026-12-10T23:48:00.000Z");
  assert.equal(pending.state, "HUMAN_APPROVAL");
  assert.equal(formatWorkflowUpdatedStatus(pending.approvalStatus), "Pending");
});

test("parseWorkflowUpdatedStatus reads approved, completed, and rejected workflows", () => {
  const approved = parseWorkflowUpdatedStatus({
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "approved",
    updatedAt: "2026-12-10T23:50:00.000Z",
  });
  const completed = parseWorkflowUpdatedStatus({
    ...workflow,
    state: "COMPLETED",
    approvalStatus: "approved",
    updatedAt: "2026-12-10T23:51:00.000Z",
  });
  const rejected = parseWorkflowUpdatedStatus({
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "rejected",
    updatedAt: "2026-12-10T23:52:00.000Z",
  });
  assert.equal(formatWorkflowUpdatedStatus(approved.approvalStatus), "Approved");
  assert.equal(completed.state, "COMPLETED");
  assert.equal(completed.updatedAt, "2026-12-10T23:51:00.000Z");
  assert.equal(formatWorkflowUpdatedStatus(completed.approvalStatus), "Approved");
  assert.equal(formatWorkflowUpdatedStatus(rejected.approvalStatus), "Rejected");
  assert.equal(formatWorkflowUpdatedTime("not-a-time"), "not-a-time");
});

test("parseWorkflowUpdatedStatus rejects an invalid payload", () => {
  assert.throws(() => parseWorkflowUpdatedStatus({ id: "workflow-1" }), /invalid/);
});
