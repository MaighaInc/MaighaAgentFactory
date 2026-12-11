import { fetchWorkflowQueue, parseWorkflowQueueItem, type WorkflowQueueRecord } from "./workflowQueue";

export interface TaskQueueFailedView {
  failed: boolean;
  reason: string;
  failedCount: number;
  completedCount: number;
  queuedCount: number;
  failedQueueItemId: string | null;
  failedWorkflowId: string | null;
  failedTaskId: string | null;
  failedStatus: string | null;
  failedResult: string | null;
  failedError: string | null;
}

export function latestFailedItem(items: WorkflowQueueRecord[]): WorkflowQueueRecord | null {
  const failed = items.filter((item) => item.status === "failed");
  if (failed.length === 0) {
    return null;
  }
  return failed.reduce((latest, item) => {
    const latestTime = latest.finishedAt ?? latest.updatedAt;
    const itemTime = item.finishedAt ?? item.updatedAt;
    return itemTime >= latestTime ? item : latest;
  });
}

export function toTaskQueueFailedView(items: WorkflowQueueRecord[]): TaskQueueFailedView {
  const failed = items.filter((item) => item.status === "failed");
  const completed = items.filter((item) => item.status === "completed");
  const queued = items.filter((item) => item.status === "queued");
  const latest = latestFailedItem(items);
  return {
    failed: failed.length > 0,
    reason: failed.length > 0 ? "Workflow queue items have failed" : "No workflow queue item has failed",
    failedCount: failed.length,
    completedCount: completed.length,
    queuedCount: queued.length,
    failedQueueItemId: latest ? latest.id : null,
    failedWorkflowId: latest ? latest.workflowId : null,
    failedTaskId: latest ? latest.taskId : null,
    failedStatus: latest ? latest.status : null,
    failedResult: latest ? latest.resultStatus : null,
    failedError: latest ? latest.error : null,
  };
}

export function parseTaskQueueFailedView(itemsValue: unknown): TaskQueueFailedView {
  if (!Array.isArray(itemsValue)) {
    throw new Error("Workflow queue response was invalid.");
  }
  return toTaskQueueFailedView(itemsValue.map((item) => parseWorkflowQueueItem(item)));
}

export function formatTaskQueueFailedFlag(value: boolean | null): string {
  if (value === null) {
    return "None";
  }
  return value ? "Yes" : "No";
}

export function formatTaskQueueFailedLabel(value: string | null): string {
  return value ?? "None";
}

export function formatTaskQueueFailedStatus(status: string | null): string {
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

export function formatTaskQueueFailedResult(status: string | null): string {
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

export async function fetchTaskQueueFailedView(): Promise<TaskQueueFailedView> {
  return toTaskQueueFailedView(await fetchWorkflowQueue());
}
