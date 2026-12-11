import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskAdvanceApproval,
  formatTaskAdvanceFlag,
  formatTaskAdvanceNextState,
  formatTaskAdvanceReason,
  formatTaskAdvanceTaskStatus,
  formatTaskAdvanceWorkflowState,
  parseTaskAdvanceView,
} from "./taskAdvance";

const task = {
  id: "task-1",
  projectId: "project-1",
  title: "Task advance created task",
  description: "Task advance created details",
  status: "pending",
  createdAt: "2026-12-11T07:55:00.000Z",
  updatedAt: "2026-12-11T07:55:00.000Z",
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
  createdAt: "2026-12-11T07:55:00.000Z",
  updatedAt: "2026-12-11T07:55:00.000Z",
};

test("parseTaskAdvanceView reports a created task workflow that can advance", () => {
  const view = parseTaskAdvanceView(task, workflow);
  assert.equal(view.canAdvance, true);
  assert.equal(formatTaskAdvanceFlag(view.canAdvance), "Yes");
  assert.equal(formatTaskAdvanceReason(view.reason), "Ready to advance");
  assert.equal(view.nextState, "ARCHITECTURE");
  assert.equal(formatTaskAdvanceNextState(view.nextState), "ARCHITECTURE");
  assert.equal(formatTaskAdvanceApproval(view.approvalStatus), "Not requested");
  assert.equal(view.state, "TASK_CREATED");
  assert.equal(view.projectId, "project-1");
  assert.equal(view.taskId, "task-1");
  assert.equal(view.workflowId, "workflow-1");
  assert.equal(formatTaskAdvanceTaskStatus(view.status), "Pending");
  assert.equal(formatTaskAdvanceWorkflowState(view.state), "TASK_CREATED");
});

test("parseTaskAdvanceView reports blocked, approved, and completed advances", () => {
  const pending = parseTaskAdvanceView(task, {
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "pending",
  });
  const approved = parseTaskAdvanceView(
    { ...task, status: "done" },
    { ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "approved" },
  );
  const rejected = parseTaskAdvanceView(
    { ...task, status: "blocked" },
    { ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "rejected" },
  );
  const timedOut = parseTaskAdvanceView(task, { ...workflow, timedOut: true });
  const finished = parseTaskAdvanceView(task, {
    ...workflow,
    state: "COMPLETED",
    approvalStatus: "approved",
  });
  const advanced = parseTaskAdvanceView(
    { ...task, status: "in_progress" },
    { ...workflow, state: "ARCHITECTURE" },
  );
  assert.equal(pending.canAdvance, false);
  assert.equal(formatTaskAdvanceReason(pending.reason), "Approval required");
  assert.equal(formatTaskAdvanceApproval(pending.approvalStatus), "Pending");
  assert.equal(approved.canAdvance, true);
  assert.equal(approved.nextState, "DEPLOYMENT");
  assert.equal(formatTaskAdvanceTaskStatus(approved.status), "Done");
  assert.equal(rejected.canAdvance, false);
  assert.equal(formatTaskAdvanceApproval(rejected.approvalStatus), "Rejected");
  assert.equal(formatTaskAdvanceTaskStatus(rejected.status), "Blocked");
  assert.equal(timedOut.canAdvance, false);
  assert.equal(formatTaskAdvanceReason(timedOut.reason), "Stage timed out");
  assert.equal(finished.canAdvance, false);
  assert.equal(formatTaskAdvanceReason(finished.reason), "Completed");
  assert.equal(formatTaskAdvanceNextState(finished.nextState), "None");
  assert.equal(advanced.canAdvance, true);
  assert.equal(advanced.nextState, "DEVELOPMENT");
  assert.equal(formatTaskAdvanceTaskStatus(advanced.status), "In progress");
});

test("parseTaskAdvanceView reads a sibling task and a missing workflow", () => {
  const sibling = parseTaskAdvanceView(
    {
      ...task,
      id: "task-3",
      title: "Task advance other task",
      status: "done",
    },
    {
      ...workflow,
      id: "workflow-3",
      taskId: "task-3",
      state: "DEVELOPMENT",
    },
  );
  const missing = parseTaskAdvanceView(task, null);
  assert.equal(sibling.workflowId, "workflow-3");
  assert.equal(sibling.taskId, "task-3");
  assert.equal(sibling.nextState, "TESTING");
  assert.equal(sibling.canAdvance, true);
  assert.equal(formatTaskAdvanceTaskStatus(sibling.status), "Done");
  assert.equal(missing.canAdvance, null);
  assert.equal(missing.reason, null);
  assert.equal(missing.workflowId, null);
  assert.equal(formatTaskAdvanceFlag(missing.canAdvance), "None");
  assert.equal(formatTaskAdvanceReason(missing.reason), "None");
  assert.equal(formatTaskAdvanceNextState(missing.nextState), "None");
  assert.equal(formatTaskAdvanceApproval(missing.approvalStatus), "None");
  assert.equal(formatTaskAdvanceWorkflowState(missing.state), "No workflow");
});

test("parseTaskAdvanceView rejects an invalid payload", () => {
  assert.throws(() => parseTaskAdvanceView({ id: "task-1" }, workflow), /invalid/);
  assert.throws(() => parseTaskAdvanceView(task, { id: "workflow-1" }), /invalid/);
});
