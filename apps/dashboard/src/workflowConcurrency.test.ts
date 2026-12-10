import assert from "node:assert/strict";
import test from "node:test";
import {
  formatRunningCapacity,
  formatWorkflowCapacity,
  parseWorkflowConcurrency,
} from "./workflowConcurrency";

const idle = {
  maxConcurrent: 2,
  running: 0,
  available: 2,
  workflowIds: [],
};

const running = {
  maxConcurrent: 2,
  running: 2,
  available: 0,
  workflowIds: ["workflow-1", "workflow-2"],
};

test("parseWorkflowConcurrency reads idle capacity", () => {
  const record = parseWorkflowConcurrency(idle);
  assert.equal(record.maxConcurrent, 2);
  assert.equal(record.available, 2);
  assert.equal(formatWorkflowCapacity(record), "Available");
  assert.equal(formatRunningCapacity(record), "No workflows are using capacity.");
});

test("parseWorkflowConcurrency reads running workflow ids", () => {
  const record = parseWorkflowConcurrency(running);
  assert.deepEqual(record.workflowIds, ["workflow-1", "workflow-2"]);
  assert.equal(record.running, 2);
  assert.equal(formatWorkflowCapacity(record), "At capacity");
  assert.equal(formatRunningCapacity(record), "2 workflows are using capacity.");
});

test("formatRunningCapacity labels one running workflow", () => {
  const record = parseWorkflowConcurrency({
    maxConcurrent: 2,
    running: 1,
    available: 1,
    workflowIds: ["workflow-1"],
  });
  assert.equal(formatWorkflowCapacity(record), "Available");
  assert.equal(formatRunningCapacity(record), "1 workflow is using capacity.");
});

test("parseWorkflowConcurrency rejects an invalid payload", () => {
  assert.throws(() => parseWorkflowConcurrency({ maxConcurrent: 2 }), /invalid/);
});

test("parseWorkflowConcurrency rejects an invalid workflow id", () => {
  assert.throws(
    () =>
      parseWorkflowConcurrency({
        maxConcurrent: 2,
        running: 1,
        available: 1,
        workflowIds: [""],
      }),
    /invalid/,
  );
});

test("parseWorkflowConcurrency rejects a zero capacity limit", () => {
  assert.throws(
    () =>
      parseWorkflowConcurrency({
        maxConcurrent: 0,
        running: 0,
        available: 0,
        workflowIds: [],
      }),
    /invalid/,
  );
});
