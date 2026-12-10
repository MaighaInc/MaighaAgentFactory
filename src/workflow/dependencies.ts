import { isWorkflowState, workflowStates, type WorkflowState } from "./states.js";

export interface WorkflowDependency {
  state: WorkflowState;
  dependsOn: WorkflowState | null;
  nextState: WorkflowState | null;
}

export function dependencyFor(state: WorkflowState): WorkflowDependency {
  const index = workflowStates.indexOf(state);
  return {
    state,
    dependsOn: index > 0 ? (workflowStates[index - 1] ?? null) : null,
    nextState: index < workflowStates.length - 1 ? (workflowStates[index + 1] ?? null) : null,
  };
}

export function canAdvance(current: WorkflowState, target: WorkflowState): boolean {
  return dependencyFor(current).nextState === target;
}

export function parseAdvanceTarget(current: WorkflowState, body: unknown): WorkflowState | "invalid" | "blocked" {
  const nextState = dependencyFor(current).nextState;
  if (nextState === null) {
    return "blocked";
  }

  if (body === undefined || body === null || (typeof body === "object" && body !== null && !("state" in body))) {
    return nextState;
  }

  if (typeof body !== "object" || body === null || !("state" in body) || typeof body.state !== "string") {
    return "invalid";
  }

  if (!isWorkflowState(body.state)) {
    return "invalid";
  }

  return canAdvance(current, body.state) ? body.state : "blocked";
}
