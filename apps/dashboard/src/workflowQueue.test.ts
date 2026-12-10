import assert from "node:assert/strict";
import test from "node:test";
import {
  formatWorkflowQueueStatus,
  parseWorkflowQueueItem,
  parseWorkflowQueueList,
} from "./workflowQueue";

const queued = {
  id: "queue-1",
  workflowId: "workflow-1",
  projectId: "project-1",
  taskId: "task-1",
  status: "queued",
  resultStatus: null,
  error: null,
  createdAt: "2026-12-10T17:00:00.000Z",
  updatedAt: "2026-12-10T17:00:00.000Z",
  startedAt: null,
  finishedAt: null,
};

const completed = {
  ...queued,
  id: "queue-2",
  workflowId: "workflow-2",
  status: "completed",
  resultStatus: "waiting_for_approval",
  startedAt: "2026-12-10T17:01:00.000Z",
  finishedAt: "2026-12-10T17:01:08.000Z",
};

test("parseWorkflowQueueItem reads a queued workflow", () => {
  const record = parseWorkflowQueueItem(queued);
  assert.equal(record.status, "queued");
  assert.equal(record.resultStatus, null);
  assert.equal(formatWorkflowQueueStatus(record.status), "Queued");
});

test("parseWorkflowQueueItem reads a completed queue item", () => {
  const record = parseWorkflowQueueItem(completed);
  assert.equal(record.resultStatus, "waiting_for_approval");
  assert.equal(record.finishedAt, "2026-12-10T17:01:08.000Z");
  assert.equal(formatWorkflowQueueStatus(record.status), "Completed");
});

test("parseWorkflowQueueList keeps submission order", () => {
  const records = parseWorkflowQueueList({ items: [queued, completed] });
  assert.deepEqual(
    records.map((item) => item.workflowId),
    ["workflow-1", "workflow-2"],
  );
});

test("parseWorkflowQueueList accepts an empty queue", () => {
  assert.deepEqual(parseWorkflowQueueList({ items: [] }), []);
});

test("formatWorkflowQueueStatus labels running and failed items", () => {
  assert.equal(formatWorkflowQueueStatus("running"), "Running");
  assert.equal(formatWorkflowQueueStatus("failed"), "Failed");
});

test("parseWorkflowQueueItem rejects an invalid payload", () => {
  assert.throws(() => parseWorkflowQueueItem({ id: "queue-1" }), /invalid/);
});

test("parseWorkflowQueueList rejects an invalid collection", () => {
  assert.throws(() => parseWorkflowQueueList({ items: [{ id: "queue-1" }] }), /invalid/);
});
