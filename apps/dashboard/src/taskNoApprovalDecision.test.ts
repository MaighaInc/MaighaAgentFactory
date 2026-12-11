import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskNoApprovalDecision,
  formatTaskNoApprovalDecisionStateLabel,
  formatTaskNoApprovalDecisionStatus,
  formatTaskNoApprovalDecisionTaskStatus,
  formatTaskNoApprovalDecisionWorkflowState,
  hasNoTaskApprovalDecision,
  parseTaskNoApprovalDecisionView,
} from "./taskNoApprovalDecision";

const task = {
  id: "task-1",
  projectId: "project-1",
  title: "Task no approval decision created task",
  description: "Task no approval decision created details",
  status: "pending",
  createdAt: "2026-12-11T07:10:00.000Z",
  updatedAt: "2026-12-11T07:10:00.000Z",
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
  createdAt: "2026-12-11T07:10:00.000Z",
  updatedAt: "2026-12-11T07:10:00.000Z",
};

test("parseTaskNoApprovalDecisionView reports that a created task has no approval decision", () => {
  const view = parseTaskNoApprovalDecisionView(task, workflow);
  assert.equal(view.noDecision, true);
  assert.equal(formatTaskNoApprovalDecision(view.noDecision), "Yes");
  assert.equal(formatTaskNoApprovalDecisionStateLabel(view.noDecision), "No decision");
  assert.equal(view.approvalStatus, "none");
  assert.equal(formatTaskNoApprovalDecisionStatus(view.approvalStatus), "Not requested");
  assert.equal(view.status, "pending");
  assert.equal(view.state, "TASK_CREATED");
  assert.equal(view.projectId, "project-1");
  assert.equal(view.taskId, "task-1");
  assert.equal(view.workflowId, "workflow-1");
  assert.equal(formatTaskNoApprovalDecisionTaskStatus(view.status), "Pending");
  assert.equal(formatTaskNoApprovalDecisionWorkflowState(view.state), "TASK_CREATED");
});

test("parseTaskNoApprovalDecisionView reports a recorded decision for pending and approved tasks", () => {
  const advanced = parseTaskNoApprovalDecisionView(
    {
      ...task,
      status: "in_progress",
    },
    {
      ...workflow,
      state: "ARCHITECTURE",
    },
  );
  const pending = parseTaskNoApprovalDecisionView(task, {
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "pending",
  });
  const approved = parseTaskNoApprovalDecisionView(task, {
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "approved",
  });
  assert.equal(advanced.noDecision, true);
  assert.equal(formatTaskNoApprovalDecision(advanced.noDecision), "Yes");
  assert.equal(formatTaskNoApprovalDecisionWorkflowState(advanced.state), "ARCHITECTURE");
  assert.equal(formatTaskNoApprovalDecisionTaskStatus(advanced.status), "In progress");
  assert.equal(pending.noDecision, false);
  assert.equal(formatTaskNoApprovalDecision(pending.noDecision), "No");
  assert.equal(formatTaskNoApprovalDecisionStateLabel(pending.noDecision), "Decision recorded");
  assert.equal(hasNoTaskApprovalDecision("pending"), false);
  assert.equal(formatTaskNoApprovalDecisionStatus(pending.approvalStatus), "Pending");
  assert.equal(approved.noDecision, false);
  assert.equal(hasNoTaskApprovalDecision("approved"), false);
  assert.equal(formatTaskNoApprovalDecisionStatus(approved.approvalStatus), "Approved");
});

test("parseTaskNoApprovalDecisionView reads rejected, completed, sibling, and missing-workflow tasks", () => {
  const rejected = parseTaskNoApprovalDecisionView(
    {
      ...task,
      id: "task-2",
      projectId: "project-2",
      title: "Task no approval decision rejected task",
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
  const completed = parseTaskNoApprovalDecisionView(task, {
    ...workflow,
    state: "COMPLETED",
    approvalStatus: "approved",
  });
  const sibling = parseTaskNoApprovalDecisionView(
    {
      ...task,
      id: "task-3",
      title: "Task no approval decision other task",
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
  const missing = parseTaskNoApprovalDecisionView(task, null);
  assert.equal(rejected.noDecision, false);
  assert.equal(formatTaskNoApprovalDecisionStatus(rejected.approvalStatus), "Rejected");
  assert.equal(formatTaskNoApprovalDecisionTaskStatus(rejected.status), "Blocked");
  assert.equal(completed.noDecision, false);
  assert.equal(formatTaskNoApprovalDecisionWorkflowState(completed.state), "COMPLETED");
  assert.equal(sibling.noDecision, false);
  assert.equal(sibling.taskId, "task-3");
  assert.equal(formatTaskNoApprovalDecisionTaskStatus(sibling.status), "Done");
  assert.equal(missing.noDecision, true);
  assert.equal(missing.workflowId, null);
  assert.equal(formatTaskNoApprovalDecisionStatus(missing.approvalStatus), "None");
  assert.equal(formatTaskNoApprovalDecisionWorkflowState(missing.state), "No workflow");
  assert.equal(hasNoTaskApprovalDecision(null), true);
  assert.equal(hasNoTaskApprovalDecision("none"), true);
  assert.equal(hasNoTaskApprovalDecision("rejected"), false);
});

test("parseTaskNoApprovalDecisionView rejects an invalid payload", () => {
  assert.throws(() => parseTaskNoApprovalDecisionView({ id: "task-1" }, workflow), /invalid/);
});
