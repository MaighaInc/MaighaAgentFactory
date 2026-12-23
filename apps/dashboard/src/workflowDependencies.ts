import { apiFetch } from "./auth";
import { workflowStates, type WorkflowState } from "./workflows";

export interface WorkflowDependencyStatus {
  workflowId: string;
  state: WorkflowState;
  dependsOn: WorkflowState | null;
  nextState: WorkflowState | null;
}

function isState(value: unknown): value is WorkflowState {
  return typeof value === "string" && (workflowStates as readonly string[]).includes(value);
}

function isOptionalState(value: unknown): value is WorkflowState | null {
  return value === null || isState(value);
}

export function parseWorkflowDependencies(value: unknown): WorkflowDependencyStatus {
  if (typeof value !== "object" || value === null) {
    throw new Error("Workflow dependency response was invalid.");
  }
  const record = value as Record<string, unknown>;
  if (
    typeof record.workflowId !== "string" ||
    record.workflowId === "" ||
    !isState(record.state) ||
    !isOptionalState(record.dependsOn) ||
    !isOptionalState(record.nextState)
  ) {
    throw new Error("Workflow dependency response was invalid.");
  }
  return {
    workflowId: record.workflowId,
    state: record.state,
    dependsOn: record.dependsOn,
    nextState: record.nextState,
  };
}

export function formatWorkflowDependencyState(state: WorkflowState | null): string {
  return state ?? "None";
}

export function formatWorkflowCanAdvance(nextState: WorkflowState | null): string {
  return nextState === null ? "No" : "Yes";
}

async function readErrorMessage(response: Response, fallback: string): Promise<string> {
  try {
    const body = (await response.json()) as { message?: unknown; error?: unknown };
    if (typeof body.message === "string" && body.message !== "") {
      return body.message;
    }
    if (typeof body.error === "string" && body.error !== "") {
      return body.error;
    }
  } catch {
    return fallback;
  }
  return fallback;
}

export async function fetchWorkflowDependencies(workflowId: string): Promise<WorkflowDependencyStatus> {
  const response = await apiFetch(`/api/workflows/${encodeURIComponent(workflowId)}/dependencies`);
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Workflow dependencies failed with status ${response.status}.`));
  }
  return parseWorkflowDependencies(await response.json());
}
