import assert from "node:assert/strict";
import test from "node:test";
import { parseQueueProcessAll, parseQueueWorkflowIds } from "./queue.js";

test("parseQueueWorkflowIds accepts one workflow id or a unique list", () => {
  assert.deepEqual(parseQueueWorkflowIds({ workflowId: "one" }), ["one"]);
  assert.deepEqual(parseQueueWorkflowIds({ workflowIds: ["one", "two"] }), ["one", "two"]);
});

test("parseQueueWorkflowIds rejects an empty list and duplicate ids", () => {
  assert.equal(parseQueueWorkflowIds({ workflowIds: [] }), undefined);
  assert.equal(parseQueueWorkflowIds({ workflowIds: ["one", "one"] }), undefined);
  assert.equal(parseQueueWorkflowIds({}), undefined);
});

test("parseQueueProcessAll reads the all flag", () => {
  assert.equal(parseQueueProcessAll({ all: true }), true);
  assert.equal(parseQueueProcessAll({ all: false }), false);
  assert.equal(parseQueueProcessAll(undefined), false);
});
