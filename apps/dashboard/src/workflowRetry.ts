import { apiFetch } from "./auth";
import { parseWorkflow, type WorkflowRecord } from "./workflows";

export const MAX_WORKFLOW_RETRIES = 3;

export interface WorkflowRetryStatus {
  workflowId: string;
  projectId: string;
  taskId: string;
  state: string;
  retryCount: number;
  retryLimit: number;
  remainingRetries: number;
  retryAllowed: boolean;
  humanInterventionRequired: boolean;
  timedOut: boolean;
}

export function toWorkflowRetryStatus(workflow: WorkflowRecord): WorkflowRetryStatus {
  const remainingRetries = Math.max(0, MAX_WORKFLOW_RETRIES - workflow.retryCount);
  return {
    workflowId: workflow.id,
    projectId: workflow.projectId,
    taskId: workflow.taskId,
    state: workflow.state,
    retryCount: workflow.retryCount,
    retryLimit: MAX_WORKFLOW_RETRIES,
    remainingRetries,
    retryAllowed:
      workflow.retryCount < MAX_WORKFLOW_RETRIES &&
      !workflow.humanInterventionRequired &&
      !workflow.timedOut,
    humanInterventionRequired: workflow.humanInterventionRequired,
    timedOut: workflow.timedOut,
  };
}

export function parseWorkflowRetryStatus(value: unknown): WorkflowRetryStatus {
  return toWorkflowRetryStatus(parseWorkflow(value));
}

export function formatWorkflowRetryFlag(value: boolean): string {
  return value ? "Yes" : "No";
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

export async function fetchWorkflowRetryStatus(workflowId: string): Promise<WorkflowRetryStatus> {
  const response = await apiFetch(`/api/workflows/${encodeURIComponent(workflowId)}`);
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Workflow retry status failed with status ${response.status}.`));
  }
  return parseWorkflowRetryStatus(await response.json());
}

export async function retryWorkflow(workflowId: string): Promise<WorkflowRetryStatus> {
  const response = await apiFetch(`/api/workflows/${encodeURIComponent(workflowId)}/retry`, {
    method: "POST",
  });
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Workflow retry failed with status ${response.status}.`));
  }
  return parseWorkflowRetryStatus(await response.json());
}
