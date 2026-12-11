import { fetchWorkflowQueue, parseWorkflowQueueItem, type WorkflowQueueRecord } from "./workflowQueue";

export interface TaskQueueFailedItem {
  id: string;
  workflowId: string;
  taskId: string;
  projectId: string;
  status: string;
  resultStatus: string | null;
  error: string | null;
}

export interface TaskQueueFailedItemsView {
  hasFailed: boolean;
  reason: string;
  itemCount: number;
  failedCount: number;
  firstQueueItemId: string | null;
  lastQueueItemId: string | null;
  items: TaskQueueFailedItem[];
}

export function toTaskQueueFailedItemsView(items: WorkflowQueueRecord[]): TaskQueueFailedItemsView {
  const failed = items.filter((item) => item.status === "failed");
  return {
    hasFailed: failed.length > 0,
    reason: failed.length > 0 ? "Failed workflow queue items are recorded" : "No failed workflow queue item is recorded",
    itemCount: items.length,
    failedCount: failed.length,
    firstQueueItemId: failed[0]?.id ?? null,
    lastQueueItemId: failed.at(-1)?.id ?? null,
    items: failed.map((item) => ({
      id: item.id,
      workflowId: item.workflowId,
      taskId: item.taskId,
      projectId: item.projectId,
      status: item.status,
      resultStatus: item.resultStatus,
      error: item.error,
    })),
  };
}

export function parseTaskQueueFailedItemsView(itemsValue: unknown): TaskQueueFailedItemsView {
  if (!Array.isArray(itemsValue)) {
    throw new Error("Workflow queue response was invalid.");
  }
  return toTaskQueueFailedItemsView(itemsValue.map((item) => parseWorkflowQueueItem(item)));
}

export function formatTaskQueueFailedItemsFlag(value: boolean | null): string {
  if (value === null) {
    return "None";
  }
  return value ? "Yes" : "No";
}

export function formatTaskQueueFailedItemsLabel(value: string | null): string {
  return value ?? "None";
}

export function formatTaskQueueFailedItemsStatus(status: string | null): string {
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

export function formatTaskQueueFailedItems(items: TaskQueueFailedItem[]): string {
  if (items.length === 0) {
    return "None";
  }
  return items
    .map((item, index) => `${index + 1}. ${formatTaskQueueFailedItemsStatus(item.status)} ${item.error ?? "None"} ${item.id}`)
    .join("\n");
}

export async function fetchTaskQueueFailedItemsView(): Promise<TaskQueueFailedItemsView> {
  return toTaskQueueFailedItemsView(await fetchWorkflowQueue());
}
