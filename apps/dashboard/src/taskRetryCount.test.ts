import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskRetryCount,
  formatTaskRetryCountState,
  formatTaskRetryCountStatus,
  formatTaskRetryCountTaskStatus,
  formatTaskRetryCountWorkflowState,
  formatTaskRetryLimit,
  formatTaskRetryUsed,
  parseTaskRetryCountView,
} from "./taskRetryCount";

const task = {
  id: "task-1",
  projectId: "project-1",
  title: "Task retry count created task",
  description: "Task retry count created details",
  status: "pending",
  createdAt: "2026-12-11T07:25:00.000Z",
  updatedAt: "2026-12-11T07:25:00.000Z",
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
  createdAt: "2026-12-11T07:25:00.000Z",
  updatedAt: "2026-12-11T07:25:00.000Z",
};

test("parseTaskRetryCountView reports an unused retry count for a created task workflow", () => {
  const view = parseTaskRetryCountView(task, workflow);
  assert.equal(view.retryCount, 0);
  assert.equal(formatTaskRetryCount(view.retryCount), "0");
  assert.equal(view.retryLimit, 3);
  assert.equal(formatTaskRetryLimit(view.retryLimit), "3");
  assert.equal(formatTaskRetryUsed(view.retryCount, view.retryLimit), "0 of 3");
  assert.equal(view.countState, "unused");
  assert.equal(formatTaskRetryCountState(view.countState), "Unused");
  assert.equal(formatTaskRetryCountStatus(view.approvalStatus), "Not requested");
  assert.equal(view.status, "pending");
  assert.equal(view.state, "TASK_CREATED");
  assert.equal(view.projectId, "project-1");
  assert.equal(view.taskId, "task-1");
  assert.equal(view.workflowId, "workflow-1");
  assert.equal(formatTaskRetryCountTaskStatus(view.status), "Pending");
  assert.equal(formatTaskRetryCountWorkflowState(view.state), "TASK_CREATED");
});

test("parseTaskRetryCountView reports retry counts that are in use and at the limit", () => {
  const once = parseTaskRetryCountView(task, { ...workflow, retryCount: 1 });
  const twice = parseTaskRetryCountView(
    {
      ...task,
      status: "in_progress",
    },
    {
      ...workflow,
      state: "ARCHITECTURE",
      retryCount: 2,
    },
  );
  const limited = parseTaskRetryCountView(task, {
    ...workflow,
    retryCount: 3,
    humanInterventionRequired: true,
  });
  assert.equal(once.retryCount, 1);
  assert.equal(once.countState, "in_use");
  assert.equal(formatTaskRetryCountState(once.countState), "In use");
  assert.equal(formatTaskRetryUsed(once.retryCount, once.retryLimit), "1 of 3");
  assert.equal(twice.retryCount, 2);
  assert.equal(formatTaskRetryUsed(twice.retryCount, twice.retryLimit), "2 of 3");
  assert.equal(formatTaskRetryCountTaskStatus(twice.status), "In progress");
  assert.equal(twice.state, "ARCHITECTURE");
  assert.equal(limited.retryCount, 3);
  assert.equal(limited.countState, "at_limit");
  assert.equal(formatTaskRetryCountState(limited.countState), "At limit");
  assert.equal(formatTaskRetryUsed(limited.retryCount, limited.retryLimit), "3 of 3");
});

test("parseTaskRetryCountView reads pending, sibling, and missing-workflow tasks", () => {
  const pending = parseTaskRetryCountView(task, {
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "pending",
  });
  const sibling = parseTaskRetryCountView(
    {
      ...task,
      id: "task-3",
      title: "Task retry count other task",
      status: "done",
    },
    {
      ...workflow,
      id: "workflow-3",
      taskId: "task-3",
      retryCount: 2,
      state: "HUMAN_APPROVAL",
      approvalStatus: "pending",
    },
  );
  const missing = parseTaskRetryCountView(task, null);
  assert.equal(pending.retryCount, 0);
  assert.equal(formatTaskRetryCountStatus(pending.approvalStatus), "Pending");
  assert.equal(sibling.retryCount, 2);
  assert.equal(sibling.taskId, "task-3");
  assert.equal(sibling.workflowId, "workflow-3");
  assert.equal(formatTaskRetryCountTaskStatus(sibling.status), "Done");
  assert.equal(missing.retryCount, null);
  assert.equal(missing.retryLimit, null);
  assert.equal(missing.countState, null);
  assert.equal(missing.workflowId, null);
  assert.equal(formatTaskRetryCount(missing.retryCount), "None");
  assert.equal(formatTaskRetryLimit(missing.retryLimit), "None");
  assert.equal(formatTaskRetryUsed(missing.retryCount, missing.retryLimit), "None");
  assert.equal(formatTaskRetryCountState(missing.countState), "None");
  assert.equal(formatTaskRetryCountStatus(missing.approvalStatus), "None");
  assert.equal(formatTaskRetryCountWorkflowState(missing.state), "No workflow");
  assert.equal(formatTaskRetryCountStatus("approved"), "Approved");
  assert.equal(formatTaskRetryCountStatus("rejected"), "Rejected");
});

test("parseTaskRetryCountView rejects an invalid payload", () => {
  assert.throws(() => parseTaskRetryCountView({ id: "task-1" }, workflow), /invalid/);
  assert.throws(() => parseTaskRetryCountView(task, { id: "workflow-1" }), /invalid/);
});
