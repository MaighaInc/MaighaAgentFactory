import { fetchWorkflowQueue, parseWorkflowQueueItem, type WorkflowQueueRecord } from "./workflowQueue";
import { nextQueuedItem } from "./taskQueueProcess";

export interface TaskQueueNextView {
  hasNext: boolean;
  reason: string;
  queuedCount: number;
  nextQueueItemId: string | null;
  nextWorkflowId: string | null;
  nextTaskId: string | null;
  nextProjectId: string | null;
  nextStatus: string | null;
  nextResult: string | null;
  nextError: string | null;
}

export function toTaskQueueNextView(items: WorkflowQueueRecord[]): TaskQueueNextView {
  const queuedCount = items.filter((item) => item.status === "queued").length;
  const next = nextQueuedItem(items);
  return {
    hasNext: next !== null,
    reason: next ? "A queued workflow is next" : "No queued workflow is next",
    queuedCount,
    nextQueueItemId: next ? next.id : null,
    nextWorkflowId: next ? next.workflowId : null,
    nextTaskId: next ? next.taskId : null,
    nextProjectId: next ? next.projectId : null,
    nextStatus: next ? next.status : null,
    nextResult: next ? next.resultStatus : null,
    nextError: next ? next.error : null,
  };
}

export function parseTaskQueueNextView(itemsValue: unknown): TaskQueueNextView {
  if (!Array.isArray(itemsValue)) {
    throw new Error("Workflow queue response was invalid.");
  }
  return toTaskQueueNextView(itemsValue.map((item) => parseWorkflowQueueItem(item)));
}

export function formatTaskQueueNextFlag(value: boolean | null): string {
  if (value === null) {
    return "None";
  }
  return value ? "Yes" : "No";
}

export function formatTaskQueueNextLabel(value: string | null): string {
  return value ?? "None";
}

export function formatTaskQueueNextStatus(status: string | null): string {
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

export function formatTaskQueueNextResult(status: string | null): string {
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

export async function fetchTaskQueueNextView(): Promise<TaskQueueNextView> {
  return toTaskQueueNextView(await fetchWorkflowQueue());
}
