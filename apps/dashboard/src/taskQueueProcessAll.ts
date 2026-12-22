import { apiFetch } from "./auth";
import { fetchWorkflowQueue, parseWorkflowQueueItem, type WorkflowQueueRecord } from "./workflowQueue";
import { nextQueuedItem } from "./taskQueueProcess";

export interface TaskQueueProcessAllView {
  canProcess: boolean;
  reason: string;
  queuedCount: number;
  nextQueueItemId: string | null;
  nextWorkflowId: string | null;
  nextTaskId: string | null;
  nextStatus: string | null;
  processedCount: number | null;
  processedStatus: string | null;
  processedResult: string | null;
  processedError: string | null;
  processedWorkflowId: string | null;
  processedQueueItemId: string | null;
  processedTaskId: string | null;
}

export function toTaskQueueProcessAllView(
  items: WorkflowQueueRecord[],
  processed: WorkflowQueueRecord[] | null = null,
): TaskQueueProcessAllView {
  const queued = items.filter((item) => item.status === "queued");
  const next = nextQueuedItem(items);
  const last = processed && processed.length > 0 ? processed[processed.length - 1] : null;
  return {
    canProcess: queued.length > 0,
    reason: queued.length > 0 ? "Ready to process" : "No queued workflow",
    queuedCount: queued.length,
    nextQueueItemId: next ? next.id : null,
    nextWorkflowId: next ? next.workflowId : null,
    nextTaskId: next ? next.taskId : null,
    nextStatus: next ? next.status : null,
    processedCount: processed ? processed.length : null,
    processedStatus: last ? last.status : null,
    processedResult: last ? last.resultStatus : null,
    processedError: last ? last.error : null,
    processedWorkflowId: last ? last.workflowId : null,
    processedQueueItemId: last ? last.id : null,
    processedTaskId: last ? last.taskId : null,
  };
}

export function parseTaskQueueProcessAllView(itemsValue: unknown, processedValue: unknown = null): TaskQueueProcessAllView {
  if (!Array.isArray(itemsValue)) {
    throw new Error("Workflow queue response was invalid.");
  }
  const items = itemsValue.map((item) => parseWorkflowQueueItem(item));
  if (processedValue !== null && !Array.isArray(processedValue)) {
    throw new Error("Workflow queue response was invalid.");
  }
  const processed = processedValue === null ? null : processedValue.map((item) => parseWorkflowQueueItem(item));
  return toTaskQueueProcessAllView(items, processed);
}

export function formatTaskQueueProcessAllFlag(value: boolean | null): string {
  if (value === null) {
    return "None";
  }
  return value ? "Yes" : "No";
}

export function formatTaskQueueProcessAllLabel(value: string | null): string {
  return value ?? "None";
}

export function formatTaskQueueProcessAllCount(value: number | null): string {
  return value === null ? "None" : String(value);
}

export function formatTaskQueueProcessAllStatus(status: string | null): string {
  if (status === "queued") {
    return "Queued";
  }
  if (status === "running") {
    return "Running";
  }
  if (status === "completed") {
    return "Completed";
  }
  if (status === "failed") {
    return "Failed";
  }
  return "None";
}

export function formatTaskQueueProcessAllResult(status: string | null): string {
  if (status === "waiting_for_approval") {
    return "Waiting for approval";
  }
  if (status === "completed") {
    return "Completed";
  }
  if (status === "failed") {
    return "Failed";
  }
  return status ?? "None";
}

export async function fetchTaskQueueProcessAllView(): Promise<TaskQueueProcessAllView> {
  return toTaskQueueProcessAllView(await fetchWorkflowQueue());
}

export async function processAllQueuedWorkflows(): Promise<WorkflowQueueRecord[]> {
  const response = await apiFetch("/api/workflows/queue/process", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ all: true }),
  });
  if (!response.ok) {
    let message = `Workflow queue processing failed with status ${response.status}.`;
    try {
      const body = (await response.json()) as { message?: unknown; error?: unknown };
      if (typeof body.message === "string" && body.message !== "") {
        message = body.message;
      } else if (typeof body.error === "string" && body.error !== "") {
        message = body.error;
      }
    } catch {
      message = `Workflow queue processing failed with status ${response.status}.`;
    }
    throw new Error(message);
  }
  const body = (await response.json()) as { processed?: unknown };
  if (!Array.isArray(body.processed)) {
    throw new Error("Workflow queue response was invalid.");
  }
  return body.processed.map((item) => parseWorkflowQueueItem(item));
}
