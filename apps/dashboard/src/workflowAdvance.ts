import { apiFetch } from "./auth";
import { fetchWorkflowDependencies, type WorkflowDependencyStatus } from "./workflowDependencies";
import { parseWorkflow, type WorkflowRecord } from "./workflows";

export interface WorkflowAdvanceStatus {
  workflowId: string;
  projectId: string;
  taskId: string;
  state: string;
  nextState: string | null;
  canAdvance: boolean;
  approvalStatus: string;
}

export function toWorkflowAdvanceStatus(
  workflow: WorkflowRecord,
  dependencies: WorkflowDependencyStatus,
): WorkflowAdvanceStatus {
  return {
    workflowId: workflow.id,
    projectId: workflow.projectId,
    taskId: workflow.taskId,
    state: workflow.state,
    nextState: dependencies.nextState,
    canAdvance: dependencies.nextState !== null,
    approvalStatus: workflow.approvalStatus,
  };
}

export function parseAdvancedWorkflow(value: unknown): WorkflowRecord {
  return parseWorkflow(value);
}

export function formatWorkflowAdvanceFlag(value: boolean): string {
  return value ? "Yes" : "No";
}

export function formatWorkflowAdvanceState(state: string | null): string {
  return state ?? "None";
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

export async function fetchWorkflowAdvanceStatus(workflow: WorkflowRecord): Promise<WorkflowAdvanceStatus> {
  const dependencies = await fetchWorkflowDependencies(workflow.id);
  return toWorkflowAdvanceStatus(workflow, dependencies);
}

export async function advanceWorkflow(workflowId: string): Promise<WorkflowRecord> {
  const response = await apiFetch(`/api/workflows/${encodeURIComponent(workflowId)}/advance`, {
    method: "POST",
  });
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Workflow advance failed with status ${response.status}.`));
  }
  return parseAdvancedWorkflow(await response.json());
}
