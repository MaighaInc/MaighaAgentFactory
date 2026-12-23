import { apiFetch } from "./auth";
export type WorkflowQueueStatus = "queued" | "running" | "completed" | "failed";

export interface WorkflowQueueRecord {
  id: string;
  workflowId: string;
  projectId: string;
  taskId: string;
  status: WorkflowQueueStatus;
  resultStatus: string | null;
  error: string | null;
  createdAt: string;
  updatedAt: string;
  startedAt: string | null;
  finishedAt: string | null;
}

const statuses: WorkflowQueueStatus[] = ["queued", "running", "completed", "failed"];

export function parseWorkflowQueueItem(value: unknown): WorkflowQueueRecord {
  if (typeof value !== "object" || value === null) {
    throw new Error("Workflow queue response was invalid.");
  }
  const record = value as Record<string, unknown>;
  if (
    typeof record.id !== "string" ||
    record.id === "" ||
    typeof record.workflowId !== "string" ||
    record.workflowId === "" ||
    typeof record.projectId !== "string" ||
    record.projectId === "" ||
    typeof record.taskId !== "string" ||
    record.taskId === "" ||
    typeof record.status !== "string" ||
    !statuses.includes(record.status as WorkflowQueueStatus) ||
    !(record.resultStatus === null || typeof record.resultStatus === "string") ||
    !(record.error === null || typeof record.error === "string") ||
    typeof record.createdAt !== "string" ||
    typeof record.updatedAt !== "string" ||
    !(record.startedAt === null || typeof record.startedAt === "string") ||
    !(record.finishedAt === null || typeof record.finishedAt === "string")
  ) {
    throw new Error("Workflow queue response was invalid.");
  }
  return {
    id: record.id,
    workflowId: record.workflowId,
    projectId: record.projectId,
    taskId: record.taskId,
    status: record.status as WorkflowQueueStatus,
    resultStatus: record.resultStatus,
    error: record.error,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    startedAt: record.startedAt,
    finishedAt: record.finishedAt,
  };
}

export function parseWorkflowQueueList(value: unknown): WorkflowQueueRecord[] {
  if (typeof value !== "object" || value === null) {
    throw new Error("Workflow queue response was invalid.");
  }
  const record = value as Record<string, unknown>;
  if (!Array.isArray(record.items)) {
    throw new Error("Workflow queue response was invalid.");
  }
  return record.items.map((item) => parseWorkflowQueueItem(item));
}

export function formatWorkflowQueueStatus(status: WorkflowQueueStatus): string {
  if (status === "queued") {
    return "Queued";
  }
  if (status === "running") {
    return "Running";
  }
  if (status === "completed") {
    return "Completed";
  }
  return "Failed";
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

export async function fetchWorkflowQueue(): Promise<WorkflowQueueRecord[]> {
  const response = await apiFetch("/api/workflows/queue");
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Workflow queue failed with status ${response.status}.`));
  }
  return parseWorkflowQueueList(await response.json());
}

export async function fetchWorkflowQueueItem(id: string): Promise<WorkflowQueueRecord> {
  const response = await apiFetch(`/api/workflows/queue/${encodeURIComponent(id)}`);
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Workflow queue item failed with status ${response.status}.`));
  }
  return parseWorkflowQueueItem(await response.json());
}

export async function queueWorkflow(workflowId: string): Promise<WorkflowQueueRecord[]> {
  const response = await apiFetch("/api/workflows/queue", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ workflowId }),
  });
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Workflow queue request failed with status ${response.status}.`));
  }
  const body = (await response.json()) as { items?: unknown };
  if (!Array.isArray(body.items)) {
    throw new Error("Workflow queue response was invalid.");
  }
  return body.items.map((item) => parseWorkflowQueueItem(item));
}

export async function processWorkflowQueue(all: boolean): Promise<WorkflowQueueRecord[]> {
  const response = await apiFetch("/api/workflows/queue/process", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ all }),
  });
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Workflow queue processing failed with status ${response.status}.`));
  }
  const body = (await response.json()) as { items?: unknown };
  return parseWorkflowQueueList({ items: body.items });
}
