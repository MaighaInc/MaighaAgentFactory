import assert from "node:assert/strict";
import test from "node:test";
import {
  formatWorkflowRecordApproval,
  formatWorkflowRecordFlag,
  normalizeWorkflowId,
  parseWorkflowRecord,
} from "./workflowRecord";

const sample = {
  id: "workflow-1",
  projectId: "project-1",
  taskId: "task-1",
  state: "TASK_CREATED",
  retryCount: 0,
  humanInterventionRequired: false,
  timedOut: false,
  approvalStatus: "none",
  createdAt: "2026-12-10T18:40:00.000Z",
  updatedAt: "2026-12-10T18:40:00.000Z",
};

test("parseWorkflowRecord reads one stored workflow", () => {
  const record = parseWorkflowRecord(sample);
  assert.equal(record.id, "workflow-1");
  assert.equal(record.state, "TASK_CREATED");
  assert.equal(record.projectId, "project-1");
  assert.equal(record.taskId, "task-1");
});

test("parseWorkflowRecord reads retry and approval fields", () => {
  const record = parseWorkflowRecord({
    ...sample,
    state: "HUMAN_APPROVAL",
    retryCount: 2,
    humanInterventionRequired: true,
    timedOut: true,
    approvalStatus: "pending",
  });
  assert.equal(record.retryCount, 2);
  assert.equal(formatWorkflowRecordFlag(record.humanInterventionRequired), "Yes");
  assert.equal(formatWorkflowRecordFlag(record.timedOut), "Yes");
  assert.equal(formatWorkflowRecordApproval(record.approvalStatus), "Pending");
});

test("normalizeWorkflowId trims a workflow id", () => {
  assert.equal(normalizeWorkflowId("  workflow-1  "), "workflow-1");
  assert.equal(normalizeWorkflowId("   "), "");
});

test("formatWorkflowRecordApproval labels stored decisions", () => {
  assert.equal(formatWorkflowRecordApproval("none"), "Not requested");
  assert.equal(formatWorkflowRecordApproval("approved"), "Approved");
  assert.equal(formatWorkflowRecordApproval("rejected"), "Rejected");
  assert.equal(formatWorkflowRecordFlag(false), "No");
});

test("parseWorkflowRecord rejects an invalid payload", () => {
  assert.throws(() => parseWorkflowRecord({ id: "workflow-1" }), /invalid/);
});
