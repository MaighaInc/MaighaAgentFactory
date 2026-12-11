import { fetchWorkflowQueue, parseWorkflowQueueItem, type WorkflowQueueRecord } from "./workflowQueue";
import { nextQueuedItem } from "./taskQueueProcess";

export interface TaskQueuePresenceView {
  queued: boolean;
  reason: string;
  queuedCount: number;
  runningCount: number;
  nextQueueItemId: string | null;
  nextWorkflowId: string | null;
  nextTaskId: string | null;
  nextStatus: string | null;
}

export function toTaskQueuePresenceView(items: WorkflowQueueRecord[]): TaskQueuePresenceView {
  const queued = items.filter((item) => item.status === "queued");
  const running = items.filter((item) => item.status === "running");
  const next = nextQueuedItem(items);
  return {
    queued: queued.length > 0,
    reason: queued.length > 0 ? "Workflows are queued" : "No workflow is queued",
    queuedCount: queued.length,
    runningCount: running.length,
    nextQueueItemId: next ? next.id : null,
    nextWorkflowId: next ? next.workflowId : null,
    nextTaskId: next ? next.taskId : null,
    nextStatus: next ? next.status : null,
  };
}

export function parseTaskQueuePresenceView(itemsValue: unknown): TaskQueuePresenceView {
  if (!Array.isArray(itemsValue)) {
    throw new Error("Workflow queue response was invalid.");
  }
  return toTaskQueuePresenceView(itemsValue.map((item) => parseWorkflowQueueItem(item)));
}

export function formatTaskQueuePresenceFlag(value: boolean | null): string {
  if (value === null) {
    return "None";
  }
  return value ? "Yes" : "No";
}

export function formatTaskQueuePresenceLabel(value: string | null): string {
  return value ?? "None";
}

export function formatTaskQueuePresenceStatus(status: string | null): string {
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

export async function fetchTaskQueuePresenceView(): Promise<TaskQueuePresenceView> {
  return toTaskQueuePresenceView(await fetchWorkflowQueue());
}
