import { fetchWorkflowQueue, parseWorkflowQueueItem, type WorkflowQueueRecord } from "./workflowQueue";

export interface TaskQueueCompletedItem {
  id: string;
  workflowId: string;
  taskId: string;
  projectId: string;
  status: string;
  resultStatus: string | null;
  error: string | null;
}

export interface TaskQueueCompletedItemsView {
  hasCompleted: boolean;
  reason: string;
  itemCount: number;
  completedCount: number;
  firstQueueItemId: string | null;
  lastQueueItemId: string | null;
  items: TaskQueueCompletedItem[];
}

export function toTaskQueueCompletedItemsView(items: WorkflowQueueRecord[]): TaskQueueCompletedItemsView {
  const completed = items.filter((item) => item.status === "completed");
  return {
    hasCompleted: completed.length > 0,
    reason: completed.length > 0 ? "Completed workflow queue items are recorded" : "No completed workflow queue item is recorded",
    itemCount: items.length,
    completedCount: completed.length,
    firstQueueItemId: completed[0]?.id ?? null,
    lastQueueItemId: completed.at(-1)?.id ?? null,
    items: completed.map((item) => ({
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

export function parseTaskQueueCompletedItemsView(itemsValue: unknown): TaskQueueCompletedItemsView {
  if (!Array.isArray(itemsValue)) {
    throw new Error("Workflow queue response was invalid.");
  }
  return toTaskQueueCompletedItemsView(itemsValue.map((item) => parseWorkflowQueueItem(item)));
}

export function formatTaskQueueCompletedItemsFlag(value: boolean | null): string {
  if (value === null) {
    return "None";
  }
  return value ? "Yes" : "No";
}

export function formatTaskQueueCompletedItemsLabel(value: string | null): string {
  return value ?? "None";
}

export function formatTaskQueueCompletedItemsStatus(status: string | null): string {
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

export function formatTaskQueueCompletedItemsResult(status: string | null): string {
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

export function formatTaskQueueCompletedItems(items: TaskQueueCompletedItem[]): string {
  if (items.length === 0) {
    return "None";
  }
  return items
    .map((item, index) => `${index + 1}. ${formatTaskQueueCompletedItemsStatus(item.status)} ${formatTaskQueueCompletedItemsResult(item.resultStatus)} ${item.id}`)
    .join("\n");
}

export async function fetchTaskQueueCompletedItemsView(): Promise<TaskQueueCompletedItemsView> {
  return toTaskQueueCompletedItemsView(await fetchWorkflowQueue());
}
