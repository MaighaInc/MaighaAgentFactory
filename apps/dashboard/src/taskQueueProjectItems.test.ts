import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskQueueProjectItems,
  formatTaskQueueProjectItemsFlag,
  formatTaskQueueProjectItemsLabel,
  formatTaskQueueProjectItemsStatus,
  parseTaskQueueProjectItemsView,
} from "./taskQueueProjectItems";

const first = {
  id: "queue-1",
  workflowId: "workflow-1",
  projectId: "project-1",
  taskId: "task-1",
  status: "completed",
  resultStatus: "waiting_for_approval",
  error: null,
  createdAt: "2026-12-11T11:05:51.602Z",
  updatedAt: "2026-12-11T11:06:02.433Z",
  startedAt: "2026-12-11T11:05:57.439Z",
  finishedAt: "2026-12-11T11:06:02.433Z",
};

const other = {
  ...first,
  id: "queue-2",
  workflowId: "workflow-2",
  projectId: "project-2",
  taskId: "task-2",
};

const queued = {
  ...first,
  id: "queue-3",
  workflowId: "workflow-3",
  taskId: "task-3",
  status: "queued",
  resultStatus: null,
  startedAt: null,
  finishedAt: null,
};

const failed = {
  ...first,
  id: "queue-4",
  workflowId: "workflow-4",
  taskId: "task-4",
  status: "failed",
  resultStatus: "failed",
  error: "A successful Architect Agent run is required.",
};

test("parseTaskQueueProjectItemsView reports that no queue item is recorded for the project", () => {
  const view = parseTaskQueueProjectItemsView([other], "project-1");
  assert.equal(view.hasItems, false);
  assert.equal(formatTaskQueueProjectItemsFlag(view.hasItems), "No");
  assert.equal(view.reason, "No workflow queue item is recorded for this project");
  assert.equal(view.projectId, "project-1");
  assert.equal(view.itemCount, 0);
  assert.equal(view.queuedCount, 0);
  assert.equal(formatTaskQueueProjectItems(view.items), "None");
  assert.equal(formatTaskQueueProjectItemsFlag(null), "None");
  assert.equal(formatTaskQueueProjectItemsLabel(null), "None");
});

test("parseTaskQueueProjectItemsView lists queue items for the selected project", () => {
  const view = parseTaskQueueProjectItemsView([first, other, queued, failed], "project-1");
  assert.equal(view.hasItems, true);
  assert.equal(formatTaskQueueProjectItemsFlag(view.hasItems), "Yes");
  assert.equal(view.reason, "Workflow queue items are recorded for this project");
  assert.equal(view.itemCount, 3);
  assert.equal(view.queuedCount, 1);
  assert.equal(view.runningCount, 0);
  assert.equal(view.completedCount, 1);
  assert.equal(view.failedCount, 1);
  assert.deepEqual(view.items.map((item) => item.id), ["queue-1", "queue-3", "queue-4"]);
  assert.equal(formatTaskQueueProjectItems(view.items), "1. Completed queue-1\n2. Queued queue-3\n3. Failed queue-4");
  assert.equal(formatTaskQueueProjectItemsStatus("running"), "Running");
  assert.equal(formatTaskQueueProjectItemsStatus(null), "None");
  assert.equal(view.items[0].projectId, "project-1");
});

test("parseTaskQueueProjectItemsView updates a queued project item after it completes", () => {
  const view = parseTaskQueueProjectItemsView(
    [first, { ...queued, status: "completed", resultStatus: "waiting_for_approval" }],
    "project-1",
  );
  assert.equal(view.itemCount, 2);
  assert.equal(view.queuedCount, 0);
  assert.equal(view.completedCount, 2);
  assert.equal(formatTaskQueueProjectItems(view.items), "1. Completed queue-1\n2. Completed queue-3");
});

test("parseTaskQueueProjectItemsView rejects an invalid payload", () => {
  assert.throws(() => parseTaskQueueProjectItemsView({ items: [] }, "project-1"), /invalid/);
  assert.throws(() => parseTaskQueueProjectItemsView([{ id: "queue-1" }], "project-1"), /invalid/);
});
