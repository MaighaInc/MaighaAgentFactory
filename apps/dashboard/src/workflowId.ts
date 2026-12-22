import { apiFetch } from "./auth";
import { parseWorkflow, type WorkflowRecord } from "./workflows";

export interface WorkflowIdStatus {
  workflowId: string;
  projectId: string;
  taskId: string;
  state: string;
  approvalStatus: string;
}

export function toWorkflowIdStatus(workflow: WorkflowRecord): WorkflowIdStatus {
  return {
    workflowId: workflow.id,
    projectId: workflow.projectId,
    taskId: workflow.taskId,
    state: workflow.state,
    approvalStatus: workflow.approvalStatus,
  };
}

export function parseWorkflowIdStatus(value: unknown): WorkflowIdStatus {
  return toWorkflowIdStatus(parseWorkflow(value));
}

export function formatWorkflowIdStatus(status: string): string {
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

export async function fetchWorkflowIdStatus(workflowId: string): Promise<WorkflowIdStatus> {
  const response = await apiFetch(`/api/workflows/${encodeURIComponent(workflowId)}`);
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, "Workflow identifier could not be loaded."));
  }
  return parseWorkflowIdStatus(await response.json());
}
