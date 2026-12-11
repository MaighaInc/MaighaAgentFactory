import { fetchWorkflowQueue, parseWorkflowQueueItem, type WorkflowQueueRecord } from "./workflowQueue";

export interface TaskQueueQueuedItem {
  id: string;
  workflowId: string;
  taskId: string;
  projectId: string;
  status: string;
  resultStatus: string | null;
  error: string | null;
}

export interface TaskQueueQueuedItemsView {
  hasQueued: boolean;
  reason: string;
  itemCount: number;
  queuedCount: number;
  firstQueueItemId: string | null;
  lastQueueItemId: string | null;
  items: TaskQueueQueuedItem[];
}

export function toTaskQueueQueuedItemsView(items: WorkflowQueueRecord[]): TaskQueueQueuedItemsView {
  const queued = items.filter((item) => item.status === "queued");
  return {
    hasQueued: queued.length > 0,
    reason: queued.length > 0 ? "Queued workflow queue items are recorded" : "No queued workflow queue item is recorded",
    itemCount: items.length,
    queuedCount: queued.length,
    firstQueueItemId: queued[0]?.id ?? null,
    lastQueueItemId: queued.at(-1)?.id ?? null,
    items: queued.map((item) => ({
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

export function parseTaskQueueQueuedItemsView(itemsValue: unknown): TaskQueueQueuedItemsView {
  if (!Array.isArray(itemsValue)) {
    throw new Error("Workflow queue response was invalid.");
  }
  return toTaskQueueQueuedItemsView(itemsValue.map((item) => parseWorkflowQueueItem(item)));
}

export function formatTaskQueueQueuedItemsFlag(value: boolean | null): string {
  if (value === null) {
    return "None";
  }
  return value ? "Yes" : "No";
}

export function formatTaskQueueQueuedItemsLabel(value: string | null): string {
  return value ?? "None";
}

export function formatTaskQueueQueuedItemsStatus(status: string | null): string {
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

export function formatTaskQueueQueuedItems(items: TaskQueueQueuedItem[]): string {
  if (items.length === 0) {
    return "None";
  }
  return items
    .map((item, index) => `${index + 1}. ${formatTaskQueueQueuedItemsStatus(item.status)} ${item.id}`)
    .join("\n");
}

export async function fetchTaskQueueQueuedItemsView(): Promise<TaskQueueQueuedItemsView> {
  return toTaskQueueQueuedItemsView(await fetchWorkflowQueue());
}
