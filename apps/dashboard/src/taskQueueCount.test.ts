import assert from "node:assert/strict";
import test from "node:test";
import { formatTaskQueueCountFlag, parseTaskQueueCountView } from "./taskQueueCount";

const base = {
  id: "queue-1",
  workflowId: "workflow-1",
  projectId: "project-1",
  taskId: "task-1",
  status: "queued",
  resultStatus: null,
  error: null,
  createdAt: "2026-12-11T09:00:00.000Z",
  updatedAt: "2026-12-11T09:00:00.000Z",
  startedAt: null,
  finishedAt: null,
};

test("parseTaskQueueCountView reports that no queue item is recorded", () => {
  const view = parseTaskQueueCountView([]);
  assert.equal(view.hasItems, false);
  assert.equal(formatTaskQueueCountFlag(view.hasItems), "No");
  assert.equal(view.reason, "No workflow queue item is recorded");
  assert.equal(view.itemCount, 0);
  assert.equal(view.queuedCount, 0);
  assert.equal(view.runningCount, 0);
  assert.equal(view.completedCount, 0);
  assert.equal(view.failedCount, 0);
  assert.equal(formatTaskQueueCountFlag(null), "None");
});

test("parseTaskQueueCountView counts queue items by status", () => {
  const view = parseTaskQueueCountView([
    base,
    { ...base, id: "queue-2", status: "queued" },
    { ...base, id: "queue-running", status: "running", startedAt: "2026-12-11T09:01:00.000Z" },
    {
      ...base,
      id: "queue-done",
      status: "completed",
      resultStatus: "waiting_for_approval",
      startedAt: "2026-12-11T09:01:00.000Z",
      finishedAt: "2026-12-11T09:01:08.000Z",
    },
    {
      ...base,
      id: "queue-done-2",
      status: "completed",
      resultStatus: "completed",
      startedAt: "2026-12-11T09:02:00.000Z",
      finishedAt: "2026-12-11T09:02:08.000Z",
    },
    {
      ...base,
      id: "queue-failed",
      status: "failed",
      resultStatus: "failed",
      error: "Architecture failed.",
      startedAt: "2026-12-11T09:03:00.000Z",
      finishedAt: "2026-12-11T09:03:04.000Z",
    },
  ]);
  assert.equal(view.hasItems, true);
  assert.equal(formatTaskQueueCountFlag(view.hasItems), "Yes");
  assert.equal(view.reason, "Workflow queue items are recorded");
  assert.equal(view.itemCount, 6);
  assert.equal(view.queuedCount, 2);
  assert.equal(view.runningCount, 1);
  assert.equal(view.completedCount, 2);
  assert.equal(view.failedCount, 1);
});

test("parseTaskQueueCountView keeps completed and failed items in the total", () => {
  const view = parseTaskQueueCountView([
    {
      ...base,
      status: "completed",
      resultStatus: "waiting_for_approval",
      startedAt: "2026-12-11T09:01:00.000Z",
      finishedAt: "2026-12-11T09:01:08.000Z",
    },
  ]);
  assert.equal(view.itemCount, 1);
  assert.equal(view.queuedCount, 0);
  assert.equal(view.completedCount, 1);
  assert.equal(view.failedCount, 0);
});

test("parseTaskQueueCountView rejects an invalid payload", () => {
  assert.throws(() => parseTaskQueueCountView({ items: [] }), /invalid/);
  assert.throws(() => parseTaskQueueCountView([{ id: "queue-1" }]), /invalid/);
});
