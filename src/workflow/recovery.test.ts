import assert from "node:assert/strict";
import test from "node:test";
import { workflowRecoveryPlan } from "./recovery.js";

test("workflowRecoveryPlan resumes an unfinished workflow from stored state", () => {
  assert.deepEqual(
    workflowRecoveryPlan({
      state: "ARCHITECTURE",
      timedOut: false,
      humanInterventionRequired: false,
    }),
    {
      recoverable: true,
      action: "resume",
      reason: "stored_state",
      state: "ARCHITECTURE",
    },
  );
});

test("workflowRecoveryPlan restores a timed-out or stopped workflow", () => {
  assert.equal(
    workflowRecoveryPlan({
      state: "DEVELOPMENT",
      timedOut: true,
      humanInterventionRequired: true,
    }).reason,
    "timed_out",
  );
  assert.deepEqual(
    workflowRecoveryPlan({
      state: "TESTING",
      timedOut: false,
      humanInterventionRequired: true,
    }),
    {
      recoverable: true,
      action: "restore",
      reason: "human_intervention",
      state: "TESTING",
    },
  );
});

test("workflowRecoveryPlan rejects a completed workflow", () => {
  assert.deepEqual(
    workflowRecoveryPlan({
      state: "COMPLETED",
      timedOut: false,
      humanInterventionRequired: false,
    }),
    {
      recoverable: false,
      action: "none",
      reason: "completed",
      state: "COMPLETED",
    },
  );
});
