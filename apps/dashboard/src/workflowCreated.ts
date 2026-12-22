import { apiFetch } from "./auth";
import { parseWorkflow, type WorkflowRecord } from "./workflows";

export interface WorkflowCreatedStatus {
  workflowId: string;
  projectId: string;
  taskId: string;
  state: string;
  createdAt: string;
  updatedAt: string;
  approvalStatus: string;
}

export function toWorkflowCreatedStatus(workflow: WorkflowRecord): WorkflowCreatedStatus {
  return {
    workflowId: workflow.id,
    projectId: workflow.projectId,
    taskId: workflow.taskId,
    state: workflow.state,
    createdAt: workflow.createdAt,
    updatedAt: workflow.updatedAt,
    approvalStatus: workflow.approvalStatus,
  };
}

export function parseWorkflowCreatedStatus(value: unknown): WorkflowCreatedStatus {
  return toWorkflowCreatedStatus(parseWorkflow(value));
}

export function formatWorkflowCreatedTime(value: string): string {
  const parsed = Date.parse(value);
  if (Number.isNaN(parsed)) {
    return value;
  }
  return new Date(parsed).toISOString();
}

export function formatWorkflowCreatedStatus(status: string): string {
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

export async function fetchWorkflowCreatedStatus(workflowId: string): Promise<WorkflowCreatedStatus> {
  const response = await apiFetch(`/api/workflows/${encodeURIComponent(workflowId)}`);
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, "Workflow created time could not be loaded."));
  }
  return parseWorkflowCreatedStatus(await response.json());
}
