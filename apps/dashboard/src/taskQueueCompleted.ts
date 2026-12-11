import { fetchWorkflowQueue, parseWorkflowQueueItem, type WorkflowQueueRecord } from "./workflowQueue";

export interface TaskQueueCompletedView {
  completed: boolean;
  reason: string;
  completedCount: number;
  failedCount: number;
  queuedCount: number;
  completedQueueItemId: string | null;
  completedWorkflowId: string | null;
  completedTaskId: string | null;
  completedStatus: string | null;
  completedResult: string | null;
}

export function latestCompletedItem(items: WorkflowQueueRecord[]): WorkflowQueueRecord | null {
  const completed = items.filter((item) => item.status === "completed");
  if (completed.length === 0) {
    return null;
  }
  return completed.reduce((latest, item) => {
    const latestTime = latest.finishedAt ?? latest.updatedAt;
    const itemTime = item.finishedAt ?? item.updatedAt;
    return itemTime >= latestTime ? item : latest;
  });
}

export function toTaskQueueCompletedView(items: WorkflowQueueRecord[]): TaskQueueCompletedView {
  const completed = items.filter((item) => item.status === "completed");
  const failed = items.filter((item) => item.status === "failed");
  const queued = items.filter((item) => item.status === "queued");
  const latest = latestCompletedItem(items);
  return {
    completed: completed.length > 0,
    reason: completed.length > 0 ? "Workflow queue items have completed" : "No workflow queue item has completed",
    completedCount: completed.length,
    failedCount: failed.length,
    queuedCount: queued.length,
    completedQueueItemId: latest ? latest.id : null,
    completedWorkflowId: latest ? latest.workflowId : null,
    completedTaskId: latest ? latest.taskId : null,
    completedStatus: latest ? latest.status : null,
    completedResult: latest ? latest.resultStatus : null,
  };
}

export function parseTaskQueueCompletedView(itemsValue: unknown): TaskQueueCompletedView {
  if (!Array.isArray(itemsValue)) {
    throw new Error("Workflow queue response was invalid.");
  }
  return toTaskQueueCompletedView(itemsValue.map((item) => parseWorkflowQueueItem(item)));
}

export function formatTaskQueueCompletedFlag(value: boolean | null): string {
  if (value === null) {
    return "None";
  }
  return value ? "Yes" : "No";
}

export function formatTaskQueueCompletedLabel(value: string | null): string {
  return value ?? "None";
}

export function formatTaskQueueCompletedStatus(status: string | null): string {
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

export function formatTaskQueueCompletedResult(status: string | null): string {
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

export async function fetchTaskQueueCompletedView(): Promise<TaskQueueCompletedView> {
  return toTaskQueueCompletedView(await fetchWorkflowQueue());
}
