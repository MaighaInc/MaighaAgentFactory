import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskRecordedApprovalDecision,
  formatTaskRecordedApprovalDecisionStateLabel,
  formatTaskRecordedApprovalDecisionStatus,
  formatTaskRecordedApprovalDecisionTaskStatus,
  formatTaskRecordedApprovalDecisionWorkflowState,
  hasRecordedTaskApprovalDecision,
  parseTaskRecordedApprovalDecisionView,
} from "./taskRecordedApprovalDecision";

const task = {
  id: "task-1",
  projectId: "project-1",
  title: "Task recorded approval decision created task",
  description: "Task recorded approval decision created details",
  status: "pending",
  createdAt: "2026-12-11T07:40:00.000Z",
  updatedAt: "2026-12-11T07:40:00.000Z",
};

const workflow = {
  id: "workflow-1",
  projectId: "project-1",
  taskId: "task-1",
  state: "TASK_CREATED",
  retryCount: 0,
  humanInterventionRequired: false,
  timedOut: false,
  approvalStatus: "none",
  createdAt: "2026-12-11T07:40:00.000Z",
  updatedAt: "2026-12-11T07:40:00.000Z",
};

test("parseTaskRecordedApprovalDecisionView reports that a created task has no recorded approval decision", () => {
  const view = parseTaskRecordedApprovalDecisionView(task, workflow);
  assert.equal(view.recorded, false);
  assert.equal(formatTaskRecordedApprovalDecision(view.recorded), "No");
  assert.equal(formatTaskRecordedApprovalDecisionStateLabel(view.recorded), "No decision");
  assert.equal(view.approvalStatus, "none");
  assert.equal(formatTaskRecordedApprovalDecisionStatus(view.approvalStatus), "Not requested");
  assert.equal(view.status, "pending");
  assert.equal(view.state, "TASK_CREATED");
  assert.equal(view.projectId, "project-1");
  assert.equal(view.taskId, "task-1");
  assert.equal(view.workflowId, "workflow-1");
  assert.equal(formatTaskRecordedApprovalDecisionTaskStatus(view.status), "Pending");
  assert.equal(formatTaskRecordedApprovalDecisionWorkflowState(view.state), "TASK_CREATED");
});

test("parseTaskRecordedApprovalDecisionView reports a recorded decision for pending and approved tasks", () => {
  const advanced = parseTaskRecordedApprovalDecisionView(
    {
      ...task,
      status: "in_progress",
    },
    {
      ...workflow,
      state: "ARCHITECTURE",
    },
  );
  const pending = parseTaskRecordedApprovalDecisionView(task, {
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "pending",
  });
  const approved = parseTaskRecordedApprovalDecisionView(task, {
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "approved",
  });
  assert.equal(advanced.recorded, false);
  assert.equal(formatTaskRecordedApprovalDecision(advanced.recorded), "No");
  assert.equal(formatTaskRecordedApprovalDecisionWorkflowState(advanced.state), "ARCHITECTURE");
  assert.equal(formatTaskRecordedApprovalDecisionTaskStatus(advanced.status), "In progress");
  assert.equal(pending.recorded, true);
  assert.equal(formatTaskRecordedApprovalDecision(pending.recorded), "Yes");
  assert.equal(formatTaskRecordedApprovalDecisionStateLabel(pending.recorded), "Decision recorded");
  assert.equal(hasRecordedTaskApprovalDecision("pending"), true);
  assert.equal(formatTaskRecordedApprovalDecisionStatus(pending.approvalStatus), "Pending");
  assert.equal(approved.recorded, true);
  assert.equal(hasRecordedTaskApprovalDecision("approved"), true);
  assert.equal(formatTaskRecordedApprovalDecisionStatus(approved.approvalStatus), "Approved");
});

test("parseTaskRecordedApprovalDecisionView reads rejected, completed, sibling, and missing-workflow tasks", () => {
  const rejected = parseTaskRecordedApprovalDecisionView(
    {
      ...task,
      id: "task-2",
      projectId: "project-2",
      title: "Task recorded approval decision rejected task",
      status: "blocked",
    },
    {
      ...workflow,
      id: "workflow-2",
      projectId: "project-2",
      taskId: "task-2",
      state: "HUMAN_APPROVAL",
      approvalStatus: "rejected",
    },
  );
  const completed = parseTaskRecordedApprovalDecisionView(task, {
    ...workflow,
    state: "COMPLETED",
    approvalStatus: "approved",
  });
  const sibling = parseTaskRecordedApprovalDecisionView(
    {
      ...task,
      id: "task-3",
      title: "Task recorded approval decision other task",
      status: "done",
    },
    {
      ...workflow,
      id: "workflow-3",
      taskId: "task-3",
      state: "HUMAN_APPROVAL",
      approvalStatus: "pending",
    },
  );
  const missing = parseTaskRecordedApprovalDecisionView(task, null);
  assert.equal(rejected.recorded, true);
  assert.equal(formatTaskRecordedApprovalDecisionStatus(rejected.approvalStatus), "Rejected");
  assert.equal(formatTaskRecordedApprovalDecisionTaskStatus(rejected.status), "Blocked");
  assert.equal(completed.recorded, true);
  assert.equal(formatTaskRecordedApprovalDecisionWorkflowState(completed.state), "COMPLETED");
  assert.equal(sibling.recorded, true);
  assert.equal(sibling.taskId, "task-3");
  assert.equal(formatTaskRecordedApprovalDecisionTaskStatus(sibling.status), "Done");
  assert.equal(missing.recorded, false);
  assert.equal(missing.workflowId, null);
  assert.equal(formatTaskRecordedApprovalDecisionStatus(missing.approvalStatus), "None");
  assert.equal(formatTaskRecordedApprovalDecisionWorkflowState(missing.state), "No workflow");
  assert.equal(hasRecordedTaskApprovalDecision(null), false);
  assert.equal(hasRecordedTaskApprovalDecision("none"), false);
  assert.equal(hasRecordedTaskApprovalDecision("rejected"), true);
});

test("parseTaskRecordedApprovalDecisionView rejects an invalid payload", () => {
  assert.throws(() => parseTaskRecordedApprovalDecisionView({ id: "task-1" }, workflow), /invalid/);
});
