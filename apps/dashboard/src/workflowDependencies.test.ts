import assert from "node:assert/strict";
import test from "node:test";
import {
  formatWorkflowCanAdvance,
  formatWorkflowDependencyState,
  parseWorkflowDependencies,
} from "./workflowDependencies";

test("parseWorkflowDependencies reads the first workflow state", () => {
  const status = parseWorkflowDependencies({
    workflowId: "workflow-1",
    state: "TASK_CREATED",
    dependsOn: null,
    nextState: "ARCHITECTURE",
  });
  assert.equal(status.state, "TASK_CREATED");
  assert.equal(formatWorkflowDependencyState(status.dependsOn), "None");
  assert.equal(formatWorkflowDependencyState(status.nextState), "ARCHITECTURE");
  assert.equal(formatWorkflowCanAdvance(status.nextState), "Yes");
});

test("parseWorkflowDependencies reads a middle workflow state", () => {
  const status = parseWorkflowDependencies({
    workflowId: "workflow-1",
    state: "ARCHITECTURE",
    dependsOn: "TASK_CREATED",
    nextState: "DEVELOPMENT",
  });
  assert.equal(status.dependsOn, "TASK_CREATED");
  assert.equal(status.nextState, "DEVELOPMENT");
});

test("parseWorkflowDependencies reads a completed workflow", () => {
  const status = parseWorkflowDependencies({
    workflowId: "workflow-1",
    state: "COMPLETED",
    dependsOn: "DEPLOYMENT",
    nextState: null,
  });
  assert.equal(formatWorkflowDependencyState(status.nextState), "None");
  assert.equal(formatWorkflowCanAdvance(status.nextState), "No");
});

test("parseWorkflowDependencies rejects an invalid payload", () => {
  assert.throws(() => parseWorkflowDependencies({ workflowId: "workflow-1" }), /invalid/);
});

test("parseWorkflowDependencies rejects an unknown state", () => {
  assert.throws(
    () =>
      parseWorkflowDependencies({
        workflowId: "workflow-1",
        state: "UNKNOWN",
        dependsOn: null,
        nextState: "ARCHITECTURE",
      }),
    /invalid/,
  );
});
