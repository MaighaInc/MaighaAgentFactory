import { apiFetch } from "./auth";
import { parseWorkflow, type WorkflowRecord } from "./workflows";

export interface WorkflowTaskIdStatus {
  taskId: string;
  projectId: string;
  workflowId: string;
  state: string;
  approvalStatus: string;
}

export function toWorkflowTaskIdStatus(workflow: WorkflowRecord): WorkflowTaskIdStatus {
  return {
    taskId: workflow.taskId,
    projectId: workflow.projectId,
    workflowId: workflow.id,
    state: workflow.state,
    approvalStatus: workflow.approvalStatus,
  };
}

export function parseWorkflowTaskIdStatus(value: unknown): WorkflowTaskIdStatus {
  return toWorkflowTaskIdStatus(parseWorkflow(value));
}

export function formatWorkflowTaskIdStatus(status: string): string {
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

export async function fetchWorkflowTaskIdStatus(workflowId: string): Promise<WorkflowTaskIdStatus> {
  const response = await apiFetch(`/api/workflows/${encodeURIComponent(workflowId)}`);
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, "Task identifier could not be loaded."));
  }
  return parseWorkflowTaskIdStatus(await response.json());
}
