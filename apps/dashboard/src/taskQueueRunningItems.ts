import { fetchWorkflowQueue, parseWorkflowQueueItem, type WorkflowQueueRecord } from "./workflowQueue";

export interface TaskQueueRunningItem {
  id: string;
  workflowId: string;
  taskId: string;
  projectId: string;
  status: string;
  resultStatus: string | null;
  error: string | null;
}

export interface TaskQueueRunningItemsView {
  hasRunning: boolean;
  reason: string;
  itemCount: number;
  runningCount: number;
  firstQueueItemId: string | null;
  lastQueueItemId: string | null;
  items: TaskQueueRunningItem[];
}

export function toTaskQueueRunningItemsView(items: WorkflowQueueRecord[]): TaskQueueRunningItemsView {
  const running = items.filter((item) => item.status === "running");
  return {
    hasRunning: running.length > 0,
    reason: running.length > 0 ? "Running workflow queue items are recorded" : "No running workflow queue item is recorded",
    itemCount: items.length,
    runningCount: running.length,
    firstQueueItemId: running[0]?.id ?? null,
    lastQueueItemId: running.at(-1)?.id ?? null,
    items: running.map((item) => ({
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

export function parseTaskQueueRunningItemsView(itemsValue: unknown): TaskQueueRunningItemsView {
  if (!Array.isArray(itemsValue)) {
    throw new Error("Workflow queue response was invalid.");
  }
  return toTaskQueueRunningItemsView(itemsValue.map((item) => parseWorkflowQueueItem(item)));
}

export function formatTaskQueueRunningItemsFlag(value: boolean | null): string {
  if (value === null) {
    return "None";
  }
  return value ? "Yes" : "No";
}

export function formatTaskQueueRunningItemsLabel(value: string | null): string {
  return value ?? "None";
}

export function formatTaskQueueRunningItemsStatus(status: string | null): string {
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

export function formatTaskQueueRunningItems(items: TaskQueueRunningItem[]): string {
  if (items.length === 0) {
    return "None";
  }
  return items
    .map((item, index) => `${index + 1}. ${formatTaskQueueRunningItemsStatus(item.status)} ${item.id}`)
    .join("\n");
}

export async function fetchTaskQueueRunningItemsView(): Promise<TaskQueueRunningItemsView> {
  return toTaskQueueRunningItemsView(await fetchWorkflowQueue());
}
