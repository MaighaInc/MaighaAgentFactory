import assert from "node:assert/strict";
import test from "node:test";
import { isWorkflowState, workflowStates } from "./states.js";

test("workflow states start at TASK_CREATED and end at COMPLETED", () => {
  assert.equal(workflowStates[0], "TASK_CREATED");
  assert.equal(workflowStates.at(-1), "COMPLETED");
  assert.equal(workflowStates.includes("HUMAN_APPROVAL"), true);
});

test("isWorkflowState accepts a known state and rejects an unknown state", () => {
  assert.equal(isWorkflowState("ARCHITECTURE"), true);
  assert.equal(isWorkflowState("UNKNOWN"), false);
});
