import { apiFetch } from "./auth";
export const WORKFLOW_CONCURRENCY_POLL_MS = 1000;

export interface WorkflowConcurrencyRecord {
  maxConcurrent: number;
  running: number;
  available: number;
  workflowIds: string[];
}

function isCount(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

export function parseWorkflowConcurrency(value: unknown): WorkflowConcurrencyRecord {
  if (typeof value !== "object" || value === null) {
    throw new Error("Workflow concurrency response was invalid.");
  }
  const record = value as Record<string, unknown>;
  if (
    !isCount(record.maxConcurrent) ||
    record.maxConcurrent < 1 ||
    !isCount(record.running) ||
    !isCount(record.available) ||
    !Array.isArray(record.workflowIds) ||
    !record.workflowIds.every((item) => typeof item === "string" && item !== "")
  ) {
    throw new Error("Workflow concurrency response was invalid.");
  }
  return {
    maxConcurrent: record.maxConcurrent,
    running: record.running,
    available: record.available,
    workflowIds: record.workflowIds,
  };
}

export function formatWorkflowCapacity(status: WorkflowConcurrencyRecord): string {
  return status.available === 0 ? "At capacity" : "Available";
}

export function formatRunningCapacity(status: WorkflowConcurrencyRecord): string {
  if (status.workflowIds.length === 0) {
    return "No workflows are using capacity.";
  }
  return `${status.workflowIds.length} workflow${status.workflowIds.length === 1 ? " is" : "s are"} using capacity.`;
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

export async function fetchWorkflowConcurrency(): Promise<WorkflowConcurrencyRecord> {
  const response = await apiFetch("/api/workflows/concurrency");
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Workflow concurrency failed with status ${response.status}.`));
  }
  return parseWorkflowConcurrency(await response.json());
}
