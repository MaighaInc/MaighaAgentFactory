import { apiFetch } from "./auth";
import { parseWorkflow, type WorkflowRecord, type WorkflowState } from "./workflows";

export interface WorkflowCompletedStatus {
  workflowId: string;
  projectId: string;
  taskId: string;
  state: WorkflowState;
  completed: boolean;
  approvalStatus: string;
  humanInterventionRequired: boolean;
  timedOut: boolean;
  updatedAt: string;
}

export function isWorkflowCompleted(state: WorkflowState): boolean {
  return state === "COMPLETED";
}

export function toWorkflowCompletedStatus(workflow: WorkflowRecord): WorkflowCompletedStatus {
  return {
    workflowId: workflow.id,
    projectId: workflow.projectId,
    taskId: workflow.taskId,
    state: workflow.state,
    completed: isWorkflowCompleted(workflow.state),
    approvalStatus: workflow.approvalStatus,
    humanInterventionRequired: workflow.humanInterventionRequired,
    timedOut: workflow.timedOut,
    updatedAt: workflow.updatedAt,
  };
}

export function parseWorkflowCompletedStatus(value: unknown): WorkflowCompletedStatus {
  return toWorkflowCompletedStatus(parseWorkflow(value));
}

export function formatWorkflowCompletedState(completed: boolean): string {
  return completed ? "Completed" : "Not completed";
}

export function formatWorkflowCompletedFlag(value: boolean): string {
  return value ? "Yes" : "No";
}

export function formatWorkflowCompletedApproval(status: string): string {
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

export async function fetchWorkflowCompletedStatus(workflowId: string): Promise<WorkflowCompletedStatus> {
  const response = await apiFetch(`/api/workflows/${encodeURIComponent(workflowId)}`);
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Workflow completed status failed with status ${response.status}.`));
  }
  return parseWorkflowCompletedStatus(await response.json());
}
