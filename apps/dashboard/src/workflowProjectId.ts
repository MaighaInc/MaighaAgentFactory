import { apiFetch } from "./auth";
import { parseWorkflow, type WorkflowRecord } from "./workflows";

export interface WorkflowProjectIdStatus {
  projectId: string;
  taskId: string;
  workflowId: string;
  state: string;
  approvalStatus: string;
}

export function toWorkflowProjectIdStatus(workflow: WorkflowRecord): WorkflowProjectIdStatus {
  return {
    projectId: workflow.projectId,
    taskId: workflow.taskId,
    workflowId: workflow.id,
    state: workflow.state,
    approvalStatus: workflow.approvalStatus,
  };
}

export function parseWorkflowProjectIdStatus(value: unknown): WorkflowProjectIdStatus {
  return toWorkflowProjectIdStatus(parseWorkflow(value));
}

export function formatWorkflowProjectIdStatus(status: string): string {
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

export async function fetchWorkflowProjectIdStatus(workflowId: string): Promise<WorkflowProjectIdStatus> {
  const response = await apiFetch(`/api/workflows/${encodeURIComponent(workflowId)}`);
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, "Project identifier could not be loaded."));
  }
  return parseWorkflowProjectIdStatus(await response.json());
}
