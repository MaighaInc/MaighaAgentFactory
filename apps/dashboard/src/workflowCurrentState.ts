import { apiFetch } from "./auth";
import { parseWorkflow, workflowProgress, type WorkflowRecord, type WorkflowState } from "./workflows";

export interface WorkflowCurrentStateStatus {
  workflowId: string;
  projectId: string;
  taskId: string;
  state: WorkflowState;
  step: number;
  totalSteps: number;
  approvalStatus: string;
  updatedAt: string;
}

export function toWorkflowCurrentStateStatus(workflow: WorkflowRecord): WorkflowCurrentStateStatus {
  const progress = workflowProgress(workflow.state);
  return {
    workflowId: workflow.id,
    projectId: workflow.projectId,
    taskId: workflow.taskId,
    state: workflow.state,
    step: progress.currentIndex + 1,
    totalSteps: progress.total,
    approvalStatus: workflow.approvalStatus,
    updatedAt: workflow.updatedAt,
  };
}

export function parseWorkflowCurrentStateStatus(value: unknown): WorkflowCurrentStateStatus {
  return toWorkflowCurrentStateStatus(parseWorkflow(value));
}

export function formatWorkflowCurrentStateStep(step: number, totalSteps: number): string {
  return `${step} of ${totalSteps}`;
}

export function formatWorkflowCurrentStateStatus(status: string): string {
  if (status === "pending") {
    return "Pending";
  }
  if (status === "approved") {
    return "Approved";
  }
  if (status === "rejected") {
    return "Rejected";
  }
  return "Not requested";
}

export function formatWorkflowCurrentStateUpdated(updatedAt: string): string {
  const parsed = Date.parse(updatedAt);
  if (Number.isNaN(parsed)) {
    return updatedAt;
  }
  return new Date(parsed).toISOString();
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

export async function fetchWorkflowCurrentStateStatus(workflowId: string): Promise<WorkflowCurrentStateStatus> {
  const response = await apiFetch(`/api/workflows/${encodeURIComponent(workflowId)}`);
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, "Workflow current state could not be loaded."));
  }
  return parseWorkflowCurrentStateStatus(await response.json());
}
