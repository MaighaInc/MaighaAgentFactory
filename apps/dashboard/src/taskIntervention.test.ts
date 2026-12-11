import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskIntervention,
  formatTaskInterventionFlag,
  formatTaskInterventionReason,
  formatTaskInterventionRetryCount,
  formatTaskInterventionStateLabel,
  formatTaskInterventionStatus,
  formatTaskInterventionTaskStatus,
  formatTaskInterventionWorkflowState,
  parseTaskInterventionView,
} from "./taskIntervention";

const task = {
  id: "task-1",
  projectId: "project-1",
  title: "Task intervention created task",
  description: "Task intervention created details",
  status: "pending",
  createdAt: "2026-12-11T07:20:00.000Z",
  updatedAt: "2026-12-11T07:20:00.000Z",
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
  createdAt: "2026-12-11T07:20:00.000Z",
  updatedAt: "2026-12-11T07:20:00.000Z",
};

test("parseTaskInterventionView reports that a created task workflow does not require intervention", () => {
  const view = parseTaskInterventionView(task, workflow);
  assert.equal(view.humanInterventionRequired, false);
  assert.equal(formatTaskIntervention(view.humanInterventionRequired), "No");
  assert.equal(formatTaskInterventionStateLabel(view.humanInterventionRequired), "Not required");
  assert.equal(view.reason, "none");
  assert.equal(formatTaskInterventionReason(view.reason), "None");
  assert.equal(view.retryCount, 0);
  assert.equal(formatTaskInterventionRetryCount(view.retryCount), "0");
  assert.equal(view.timedOut, false);
  assert.equal(formatTaskInterventionFlag(view.timedOut), "No");
  assert.equal(formatTaskInterventionStatus(view.approvalStatus), "Not requested");
  assert.equal(view.status, "pending");
  assert.equal(view.state, "TASK_CREATED");
  assert.equal(view.projectId, "project-1");
  assert.equal(view.taskId, "task-1");
  assert.equal(view.workflowId, "workflow-1");
  assert.equal(formatTaskInterventionTaskStatus(view.status), "Pending");
  assert.equal(formatTaskInterventionWorkflowState(view.state), "TASK_CREATED");
});

test("parseTaskInterventionView reports retry-limit, timed-out, and rejected interventions", () => {
  const limited = parseTaskInterventionView(task, {
    ...workflow,
    retryCount: 3,
    humanInterventionRequired: true,
  });
  const expired = parseTaskInterventionView(
    {
      ...task,
      status: "in_progress",
    },
    {
      ...workflow,
      state: "ARCHITECTURE",
      humanInterventionRequired: true,
      timedOut: true,
    },
  );
  const rejected = parseTaskInterventionView(task, {
    ...workflow,
    state: "HUMAN_APPROVAL",
    humanInterventionRequired: true,
    approvalStatus: "rejected",
  });
  const other = parseTaskInterventionView(task, {
    ...workflow,
    retryCount: 1,
    humanInterventionRequired: true,
  });
  assert.equal(limited.humanInterventionRequired, true);
  assert.equal(formatTaskIntervention(limited.humanInterventionRequired), "Yes");
  assert.equal(formatTaskInterventionStateLabel(limited.humanInterventionRequired), "Required");
  assert.equal(limited.reason, "retry_limit");
  assert.equal(formatTaskInterventionReason(limited.reason), "Retry limit reached");
  assert.equal(formatTaskInterventionRetryCount(limited.retryCount), "3");
  assert.equal(expired.reason, "timed_out");
  assert.equal(formatTaskInterventionReason(expired.reason), "Stage timed out");
  assert.equal(formatTaskInterventionTaskStatus(expired.status), "In progress");
  assert.equal(formatTaskInterventionFlag(expired.timedOut), "Yes");
  assert.equal(rejected.reason, "approval_rejected");
  assert.equal(formatTaskInterventionReason(rejected.reason), "Approval rejected");
  assert.equal(formatTaskInterventionStatus(rejected.approvalStatus), "Rejected");
  assert.equal(other.reason, "human_intervention");
  assert.equal(formatTaskInterventionReason(other.reason), "Human intervention required");
});

test("parseTaskInterventionView reads pending, sibling, and missing-workflow tasks", () => {
  const pending = parseTaskInterventionView(task, {
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "pending",
  });
  const sibling = parseTaskInterventionView(
    {
      ...task,
      id: "task-3",
      title: "Task intervention other task",
      status: "done",
    },
    {
      ...workflow,
      id: "workflow-3",
      taskId: "task-3",
      state: "HUMAN_APPROVAL",
      approvalStatus: "rejected",
      humanInterventionRequired: true,
    },
  );
  const missing = parseTaskInterventionView(task, null);
  assert.equal(pending.humanInterventionRequired, false);
  assert.equal(formatTaskInterventionStatus(pending.approvalStatus), "Pending");
  assert.equal(sibling.humanInterventionRequired, true);
  assert.equal(sibling.reason, "approval_rejected");
  assert.equal(sibling.taskId, "task-3");
  assert.equal(sibling.workflowId, "workflow-3");
  assert.equal(formatTaskInterventionTaskStatus(sibling.status), "Done");
  assert.equal(missing.humanInterventionRequired, false);
  assert.equal(missing.workflowId, null);
  assert.equal(missing.retryCount, null);
  assert.equal(formatTaskInterventionRetryCount(missing.retryCount), "None");
  assert.equal(formatTaskInterventionStatus(missing.approvalStatus), "None");
  assert.equal(formatTaskInterventionWorkflowState(missing.state), "No workflow");
  assert.equal(formatTaskInterventionStatus("approved"), "Approved");
});

test("parseTaskInterventionView rejects an invalid payload", () => {
  assert.throws(() => parseTaskInterventionView({ id: "task-1" }, workflow), /invalid/);
  assert.throws(() => parseTaskInterventionView(task, { id: "workflow-1" }), /invalid/);
});
