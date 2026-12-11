import { fetchWorkflowQueue, parseWorkflowQueueItem, type WorkflowQueueRecord } from "./workflowQueue";
import { latestFailedItem } from "./taskQueueFailed";

export interface TaskQueueFailedErrorView {
  hasError: boolean;
  reason: string;
  failedCount: number;
  failedError: string | null;
  failedQueueItemId: string | null;
  failedWorkflowId: string | null;
  failedTaskId: string | null;
  failedProjectId: string | null;
  failedStatus: string | null;
  failedResult: string | null;
}

export function toTaskQueueFailedErrorView(items: WorkflowQueueRecord[]): TaskQueueFailedErrorView {
  const failedCount = items.filter((item) => item.status === "failed").length;
  const latest = latestFailedItem(items);
  const error = latest?.error ?? null;
  const hasError = typeof error === "string" && error.length > 0;
  return {
    hasError,
    reason: hasError ? "A failed workflow queue error is recorded" : "No failed workflow queue error is recorded",
    failedCount,
    failedError: hasError ? error : null,
    failedQueueItemId: latest ? latest.id : null,
    failedWorkflowId: latest ? latest.workflowId : null,
    failedTaskId: latest ? latest.taskId : null,
    failedProjectId: latest ? latest.projectId : null,
    failedStatus: latest ? latest.status : null,
    failedResult: latest ? latest.resultStatus : null,
  };
}

export function parseTaskQueueFailedErrorView(itemsValue: unknown): TaskQueueFailedErrorView {
  if (!Array.isArray(itemsValue)) {
    throw new Error("Workflow queue response was invalid.");
  }
  return toTaskQueueFailedErrorView(itemsValue.map((item) => parseWorkflowQueueItem(item)));
}

export function formatTaskQueueFailedErrorFlag(value: boolean | null): string {
  if (value === null) {
    return "None";
  }
  return value ? "Yes" : "No";
}

export function formatTaskQueueFailedErrorLabel(value: string | null): string {
  return value ?? "None";
}

export function formatTaskQueueFailedErrorStatus(status: string | null): string {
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

export function formatTaskQueueFailedErrorResult(status: string | null): string {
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

export async function fetchTaskQueueFailedErrorView(): Promise<TaskQueueFailedErrorView> {
  return toTaskQueueFailedErrorView(await fetchWorkflowQueue());
}
