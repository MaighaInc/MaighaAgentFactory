import { apiFetch } from "./auth";
import { parseWorkflow, type WorkflowRecord } from "./workflows";

export interface WorkflowUpdatedStatus {
  workflowId: string;
  projectId: string;
  taskId: string;
  state: string;
  updatedAt: string;
  createdAt: string;
  approvalStatus: string;
}

export function toWorkflowUpdatedStatus(workflow: WorkflowRecord): WorkflowUpdatedStatus {
  return {
    workflowId: workflow.id,
    projectId: workflow.projectId,
    taskId: workflow.taskId,
    state: workflow.state,
    updatedAt: workflow.updatedAt,
    createdAt: workflow.createdAt,
    approvalStatus: workflow.approvalStatus,
  };
}

export function parseWorkflowUpdatedStatus(value: unknown): WorkflowUpdatedStatus {
  return toWorkflowUpdatedStatus(parseWorkflow(value));
}

export function formatWorkflowUpdatedTime(value: string): string {
  const parsed = Date.parse(value);
  if (Number.isNaN(parsed)) {
    return value;
  }
  return new Date(parsed).toISOString();
}

export function formatWorkflowUpdatedStatus(status: string): string {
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

export async function fetchWorkflowUpdatedStatus(workflowId: string): Promise<WorkflowUpdatedStatus> {
  const response = await apiFetch(`/api/workflows/${encodeURIComponent(workflowId)}`);
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, "Workflow last updated time could not be loaded."));
  }
  return parseWorkflowUpdatedStatus(await response.json());
}
