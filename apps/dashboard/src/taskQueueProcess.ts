import { apiFetch } from "./auth";
import { fetchWorkflowQueue, parseWorkflowQueueItem, type WorkflowQueueRecord } from "./workflowQueue";

export interface TaskQueueProcessView {
  canProcess: boolean;
  reason: string;
  queuedCount: number;
  nextQueueItemId: string | null;
  nextWorkflowId: string | null;
  nextTaskId: string | null;
  nextStatus: string | null;
  processedStatus: string | null;
  processedResult: string | null;
  processedError: string | null;
  processedWorkflowId: string | null;
  processedQueueItemId: string | null;
  processedTaskId: string | null;
}

export function nextQueuedItem(items: WorkflowQueueRecord[]): WorkflowQueueRecord | null {
  return items.find((item) => item.status === "queued") ?? null;
}

export function toTaskQueueProcessView(
  items: WorkflowQueueRecord[],
  processed: WorkflowQueueRecord | null = null,
): TaskQueueProcessView {
  const queued = items.filter((item) => item.status === "queued");
  const next = nextQueuedItem(items);
  return {
    canProcess: queued.length > 0,
    reason: queued.length > 0 ? "Ready to process" : "No queued workflow",
    queuedCount: queued.length,
    nextQueueItemId: next ? next.id : null,
    nextWorkflowId: next ? next.workflowId : null,
    nextTaskId: next ? next.taskId : null,
    nextStatus: next ? next.status : null,
    processedStatus: processed ? processed.status : null,
    processedResult: processed ? processed.resultStatus : null,
    processedError: processed ? processed.error : null,
    processedWorkflowId: processed ? processed.workflowId : null,
    processedQueueItemId: processed ? processed.id : null,
    processedTaskId: processed ? processed.taskId : null,
  };
}

export function parseTaskQueueProcessView(itemsValue: unknown, processedValue: unknown = null): TaskQueueProcessView {
  if (!Array.isArray(itemsValue)) {
    throw new Error("Workflow queue response was invalid.");
  }
  const items = itemsValue.map((item) => parseWorkflowQueueItem(item));
  const processed = processedValue === null ? null : parseWorkflowQueueItem(processedValue);
  return toTaskQueueProcessView(items, processed);
}

export function formatTaskQueueProcessFlag(value: boolean | null): string {
  if (value === null) {
    return "None";
  }
  return value ? "Yes" : "No";
}

export function formatTaskQueueProcessLabel(value: string | null): string {
  return value ?? "None";
}

export function formatTaskQueueProcessStatus(status: string | null): string {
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

export function formatTaskQueueProcessResult(status: string | null): string {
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

export async function fetchTaskQueueProcessView(): Promise<TaskQueueProcessView> {
  return toTaskQueueProcessView(await fetchWorkflowQueue());
}

export async function processNextQueuedWorkflow(): Promise<WorkflowQueueRecord | null> {
  const response = await apiFetch("/api/workflows/queue/process", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ all: false }),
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
  const processed = body.processed.map((item) => parseWorkflowQueueItem(item));
  return processed[0] ?? null;
}
