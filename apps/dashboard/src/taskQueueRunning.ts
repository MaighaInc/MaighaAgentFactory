import { fetchWorkflowQueue, parseWorkflowQueueItem, type WorkflowQueueRecord } from "./workflowQueue";

export interface TaskQueueRunningView {
  running: boolean;
  reason: string;
  runningCount: number;
  queuedCount: number;
  runningQueueItemId: string | null;
  runningWorkflowId: string | null;
  runningTaskId: string | null;
  runningStatus: string | null;
}

export function runningQueueItem(items: WorkflowQueueRecord[]): WorkflowQueueRecord | null {
  return items.find((item) => item.status === "running") ?? null;
}

export function toTaskQueueRunningView(items: WorkflowQueueRecord[]): TaskQueueRunningView {
  const running = items.filter((item) => item.status === "running");
  const queued = items.filter((item) => item.status === "queued");
  const current = runningQueueItem(items);
  return {
    running: running.length > 0,
    reason: running.length > 0 ? "A workflow queue item is running" : "No workflow queue item is running",
    runningCount: running.length,
    queuedCount: queued.length,
    runningQueueItemId: current ? current.id : null,
    runningWorkflowId: current ? current.workflowId : null,
    runningTaskId: current ? current.taskId : null,
    runningStatus: current ? current.status : null,
  };
}

export function parseTaskQueueRunningView(itemsValue: unknown): TaskQueueRunningView {
  if (!Array.isArray(itemsValue)) {
    throw new Error("Workflow queue response was invalid.");
  }
  return toTaskQueueRunningView(itemsValue.map((item) => parseWorkflowQueueItem(item)));
}

export function formatTaskQueueRunningFlag(value: boolean | null): string {
  if (value === null) {
    return "None";
  }
  return value ? "Yes" : "No";
}

export function formatTaskQueueRunningLabel(value: string | null): string {
  return value ?? "None";
}

export function formatTaskQueueRunningStatus(status: string | null): string {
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

export async function fetchTaskQueueRunningView(): Promise<TaskQueueRunningView> {
  return toTaskQueueRunningView(await fetchWorkflowQueue());
}
