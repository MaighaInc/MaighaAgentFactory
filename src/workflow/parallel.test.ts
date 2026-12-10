import assert from "node:assert/strict";
import test from "node:test";
import { beginWorkflowExecution, endWorkflowExecution, listRunningWorkflows, parseWorkflowIds } from "./parallel.js";

test("parseWorkflowIds accepts unique workflow ids", () => {
  assert.deepEqual(parseWorkflowIds({ workflowIds: ["one", "two"] }), ["one", "two"]);
});

test("parseWorkflowIds rejects an empty list and duplicate ids", () => {
  assert.equal(parseWorkflowIds({ workflowIds: [] }), undefined);
  assert.equal(parseWorkflowIds({ workflowIds: ["one", "one"] }), undefined);
  assert.equal(parseWorkflowIds({}), undefined);
});

test("beginWorkflowExecution rejects a workflow that is already running", () => {
  assert.equal(beginWorkflowExecution(["workflow-a"]), true);
  assert.equal(listRunningWorkflows().includes("workflow-a"), true);
  assert.equal(beginWorkflowExecution(["workflow-a", "workflow-b"]), false);
  assert.equal(beginWorkflowExecution(["workflow-b"]), true);
  endWorkflowExecution(["workflow-a", "workflow-b"]);
  assert.equal(listRunningWorkflows().includes("workflow-a"), false);
  assert.equal(listRunningWorkflows().includes("workflow-b"), false);
});
