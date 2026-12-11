import { fetchWorkflowQueue, parseWorkflowQueueItem, type WorkflowQueueRecord } from "./workflowQueue";

export interface TaskQueueEmptyView {
  empty: boolean;
  reason: string;
  itemCount: number;
  queuedCount: number;
  runningCount: number;
  completedCount: number;
  failedCount: number;
}

export function toTaskQueueEmptyView(items: WorkflowQueueRecord[]): TaskQueueEmptyView {
  const queuedCount = items.filter((item) => item.status === "queued").length;
  const runningCount = items.filter((item) => item.status === "running").length;
  const completedCount = items.filter((item) => item.status === "completed").length;
  const failedCount = items.filter((item) => item.status === "failed").length;
  const empty = queuedCount === 0 && runningCount === 0;
  return {
    empty,
    reason: empty ? "The workflow queue is empty" : "The workflow queue is not empty",
    itemCount: items.length,
    queuedCount,
    runningCount,
    completedCount,
    failedCount,
  };
}

export function parseTaskQueueEmptyView(itemsValue: unknown): TaskQueueEmptyView {
  if (!Array.isArray(itemsValue)) {
    throw new Error("Workflow queue response was invalid.");
  }
  return toTaskQueueEmptyView(itemsValue.map((item) => parseWorkflowQueueItem(item)));
}

export function formatTaskQueueEmptyFlag(value: boolean | null): string {
  if (value === null) {
    return "None";
  }
  return value ? "Yes" : "No";
}

export async function fetchTaskQueueEmptyView(): Promise<TaskQueueEmptyView> {
  return toTaskQueueEmptyView(await fetchWorkflowQueue());
}
