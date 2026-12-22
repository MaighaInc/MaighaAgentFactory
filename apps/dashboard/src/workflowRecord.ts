import { apiFetch } from "./auth";
import { parseWorkflow, type WorkflowRecord } from "./workflows";

export function parseWorkflowRecord(value: unknown): WorkflowRecord {
  return parseWorkflow(value);
}

export function normalizeWorkflowId(value: string): string {
  return value.trim();
}

export function formatWorkflowRecordFlag(value: boolean): string {
  return value ? "Yes" : "No";
}

export function formatWorkflowRecordApproval(status: string): string {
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

export async function fetchWorkflowRecord(workflowId: string): Promise<WorkflowRecord | null> {
  const response = await apiFetch(`/api/workflows/${encodeURIComponent(workflowId)}`);
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Workflow record failed with status ${response.status}.`));
  }
  return parseWorkflowRecord(await response.json());
}
