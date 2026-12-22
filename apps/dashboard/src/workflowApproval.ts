import { apiFetch } from "./auth";
import { parseApproval, type ApprovalRecord } from "./approvals";

export type WorkflowApprovalStatus = ApprovalRecord;

export function parseWorkflowApprovalStatus(value: unknown): WorkflowApprovalStatus {
  return parseApproval(value);
}

export function formatWorkflowApprovalStatus(status: string): string {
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

export function formatWorkflowApprovalFlag(value: boolean): string {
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

export async function fetchWorkflowApprovalStatus(workflowId: string): Promise<WorkflowApprovalStatus> {
  const response = await apiFetch(`/api/workflows/${encodeURIComponent(workflowId)}/approval`);
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Workflow approval failed with status ${response.status}.`));
  }
  return parseWorkflowApprovalStatus(await response.json());
}
