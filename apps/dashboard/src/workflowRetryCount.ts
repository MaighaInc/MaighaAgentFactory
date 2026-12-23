import { apiFetch } from "./auth";
import { parseWorkflow, type WorkflowRecord, type WorkflowState } from "./workflows";

export const WORKFLOW_RETRY_COUNT_LIMIT = 3;

export type WorkflowRetryCountState = "unused" | "in_use" | "at_limit";

export interface WorkflowRetryCountStatus {
  workflowId: string;
  projectId: string;
  taskId: string;
  state: WorkflowState;
  retryCount: number;
  retryLimit: number;
  countState: WorkflowRetryCountState;
  updatedAt: string;
}

export function retryCountState(retryCount: number): WorkflowRetryCountState {
  if (retryCount <= 0) {
    return "unused";
  }
  if (retryCount >= WORKFLOW_RETRY_COUNT_LIMIT) {
    return "at_limit";
  }
  return "in_use";
}

export function toWorkflowRetryCountStatus(workflow: WorkflowRecord): WorkflowRetryCountStatus {
  return {
    workflowId: workflow.id,
    projectId: workflow.projectId,
    taskId: workflow.taskId,
    state: workflow.state,
    retryCount: workflow.retryCount,
    retryLimit: WORKFLOW_RETRY_COUNT_LIMIT,
    countState: retryCountState(workflow.retryCount),
    updatedAt: workflow.updatedAt,
  };
}

export function parseWorkflowRetryCountStatus(value: unknown): WorkflowRetryCountStatus {
  return toWorkflowRetryCountStatus(parseWorkflow(value));
}

export function formatWorkflowRetryCountState(state: WorkflowRetryCountState): string {
  if (state === "in_use") {
    return "In use";
  }
  if (state === "at_limit") {
    return "At limit";
  }
  return "Unused";
}

export function formatWorkflowRetryCount(retryCount: number, retryLimit: number): string {
  return `${retryCount} of ${retryLimit}`;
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

export async function fetchWorkflowRetryCountStatus(workflowId: string): Promise<WorkflowRetryCountStatus> {
  const response = await apiFetch(`/api/workflows/${encodeURIComponent(workflowId)}`);
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Workflow retry count failed with status ${response.status}.`));
  }
  return parseWorkflowRetryCountStatus(await response.json());
}
