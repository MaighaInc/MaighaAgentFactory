import assert from "node:assert/strict";
import test from "node:test";
import {
  formatWorkflowRecoveryAction,
  formatWorkflowRecoveryFlag,
  formatWorkflowRecoveryReason,
  parseWorkflowRecoveryList,
  parseWorkflowRecoveryPlan,
  parseWorkflowRecoveryRecord,
  parseWorkflowRecoveryResult,
} from "./workflowRecovery";

const needing = {
  id: "workflow-1",
  projectId: "project-1",
  taskId: "task-1",
  state: "TASK_CREATED",
  retryCount: 3,
  humanInterventionRequired: true,
  timedOut: false,
  updatedAt: "2026-12-10T17:40:00.000Z",
};

const resumePlan = {
  workflowId: "workflow-2",
  state: "ARCHITECTURE",
  recoverable: true,
  action: "resume",
  reason: "stored_state",
  retryCount: 0,
  humanInterventionRequired: false,
  timedOut: false,
};

test("parseWorkflowRecoveryRecord reads a workflow that needs recovery", () => {
  const record = parseWorkflowRecoveryRecord(needing);
  assert.equal(record.humanInterventionRequired, true);
  assert.equal(record.retryCount, 3);
  assert.equal(formatWorkflowRecoveryFlag(record.timedOut), "No");
});

test("parseWorkflowRecoveryList reads workflows that need recovery", () => {
  const records = parseWorkflowRecoveryList({ workflows: [needing] });
  assert.equal(records[0]?.id, "workflow-1");
});

test("parseWorkflowRecoveryList accepts an empty list", () => {
  assert.deepEqual(parseWorkflowRecoveryList({ workflows: [] }), []);
});

test("parseWorkflowRecoveryPlan reads a stored-state recovery plan", () => {
  const plan = parseWorkflowRecoveryPlan(resumePlan);
  assert.equal(plan.recoverable, true);
  assert.equal(formatWorkflowRecoveryAction(plan.action), "Resume");
  assert.equal(formatWorkflowRecoveryReason(plan.reason), "Stored state");
});

test("formatWorkflowRecoveryReason labels timeout, intervention, and completion", () => {
  assert.equal(formatWorkflowRecoveryReason("timed_out"), "Timed out");
  assert.equal(formatWorkflowRecoveryReason("human_intervention"), "Human intervention");
  assert.equal(formatWorkflowRecoveryReason("completed"), "Completed");
  assert.equal(formatWorkflowRecoveryAction("restore"), "Restore");
  assert.equal(formatWorkflowRecoveryAction("none"), "None");
  assert.equal(formatWorkflowRecoveryFlag(true), "Yes");
});

test("parseWorkflowRecoveryResult reads a restored workflow", () => {
  const result = parseWorkflowRecoveryResult({
    workflowId: "workflow-1",
    recovered: true,
    action: "restore",
    reason: "human_intervention",
    workflow: {
      state: "TASK_CREATED",
      retryCount: 0,
      humanInterventionRequired: false,
      timedOut: false,
    },
  });
  assert.equal(result.recovered, true);
  assert.equal(result.retryCount, 0);
  assert.equal(result.humanInterventionRequired, false);
});

test("parseWorkflowRecoveryPlan rejects an invalid payload", () => {
  assert.throws(() => parseWorkflowRecoveryPlan({ workflowId: "workflow-1" }), /invalid/);
});

test("parseWorkflowRecoveryList rejects an invalid collection", () => {
  assert.throws(() => parseWorkflowRecoveryList({ workflows: [{ id: "workflow-1" }] }), /invalid/);
});
