import { fetchWorkflowQueue, parseWorkflowQueueItem, type WorkflowQueueRecord } from "./workflowQueue";
import { runningQueueItem } from "./taskQueueRunning";

export interface TaskQueueRunningItemView {
  hasRunning: boolean;
  reason: string;
  runningCount: number;
  queuedCount: number;
  runningQueueItemId: string | null;
  runningWorkflowId: string | null;
  runningTaskId: string | null;
  runningProjectId: string | null;
  runningStatus: string | null;
  runningResult: string | null;
  runningError: string | null;
}

export function toTaskQueueRunningItemView(items: WorkflowQueueRecord[]): TaskQueueRunningItemView {
  const runningCount = items.filter((item) => item.status === "running").length;
  const queuedCount = items.filter((item) => item.status === "queued").length;
  const current = runningQueueItem(items);
  return {
    hasRunning: current !== null,
    reason: current ? "A workflow queue item is running" : "No workflow queue item is running",
    runningCount,
    queuedCount,
    runningQueueItemId: current ? current.id : null,
    runningWorkflowId: current ? current.workflowId : null,
    runningTaskId: current ? current.taskId : null,
    runningProjectId: current ? current.projectId : null,
    runningStatus: current ? current.status : null,
    runningResult: current ? current.resultStatus : null,
    runningError: current ? current.error : null,
  };
}

export function parseTaskQueueRunningItemView(itemsValue: unknown): TaskQueueRunningItemView {
  if (!Array.isArray(itemsValue)) {
    throw new Error("Workflow queue response was invalid.");
  }
  return toTaskQueueRunningItemView(itemsValue.map((item) => parseWorkflowQueueItem(item)));
}

export function formatTaskQueueRunningItemFlag(value: boolean | null): string {
  if (value === null) {
    return "None";
  }
  return value ? "Yes" : "No";
}

export function formatTaskQueueRunningItemLabel(value: string | null): string {
  return value ?? "None";
}

export function formatTaskQueueRunningItemStatus(status: string | null): string {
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

export function formatTaskQueueRunningItemResult(status: string | null): string {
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

export async function fetchTaskQueueRunningItemView(): Promise<TaskQueueRunningItemView> {
  return toTaskQueueRunningItemView(await fetchWorkflowQueue());
}
