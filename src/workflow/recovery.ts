import type { WorkflowState } from "./states.js";

export type WorkflowRecoveryReason = "completed" | "timed_out" | "human_intervention" | "stored_state";
export type WorkflowRecoveryAction = "restore" | "resume" | "none";

export interface WorkflowRecoveryPlan {
  recoverable: boolean;
  action: WorkflowRecoveryAction;
  reason: WorkflowRecoveryReason;
  state: WorkflowState;
}

export function workflowRecoveryPlan(input: {
  state: WorkflowState;
  timedOut: boolean;
  humanInterventionRequired: boolean;
}): WorkflowRecoveryPlan {
  if (input.state === "COMPLETED") {
    return {
      recoverable: false,
      action: "none",
      reason: "completed",
      state: input.state,
    };
  }

  if (input.timedOut) {
    return {
      recoverable: true,
      action: "restore",
      reason: "timed_out",
      state: input.state,
    };
  }

  if (input.humanInterventionRequired) {
    return {
      recoverable: true,
      action: "restore",
      reason: "human_intervention",
      state: input.state,
    };
  }

  return {
    recoverable: true,
    action: "resume",
    reason: "stored_state",
    state: input.state,
  };
}
