import { fetchWorkflowQueue, parseWorkflowQueueItem, type WorkflowQueueRecord } from "./workflowQueue";
import { latestCompletedItem } from "./taskQueueCompleted";

export interface TaskQueueCompletedResultView {
  hasResult: boolean;
  reason: string;
  completedCount: number;
  completedResult: string | null;
  completedQueueItemId: string | null;
  completedWorkflowId: string | null;
  completedTaskId: string | null;
  completedProjectId: string | null;
  completedStatus: string | null;
  completedError: string | null;
}

export function toTaskQueueCompletedResultView(items: WorkflowQueueRecord[]): TaskQueueCompletedResultView {
  const completedCount = items.filter((item) => item.status === "completed").length;
  const latest = latestCompletedItem(items);
  const result = latest?.resultStatus ?? null;
  const hasResult = typeof result === "string" && result.length > 0;
  return {
    hasResult,
    reason: hasResult ? "A completed workflow queue result is recorded" : "No completed workflow queue result is recorded",
    completedCount,
    completedResult: hasResult ? result : null,
    completedQueueItemId: latest ? latest.id : null,
    completedWorkflowId: latest ? latest.workflowId : null,
    completedTaskId: latest ? latest.taskId : null,
    completedProjectId: latest ? latest.projectId : null,
    completedStatus: latest ? latest.status : null,
    completedError: latest ? latest.error : null,
  };
}

export function parseTaskQueueCompletedResultView(itemsValue: unknown): TaskQueueCompletedResultView {
  if (!Array.isArray(itemsValue)) {
    throw new Error("Workflow queue response was invalid.");
  }
  return toTaskQueueCompletedResultView(itemsValue.map((item) => parseWorkflowQueueItem(item)));
}

export function formatTaskQueueCompletedResultFlag(value: boolean | null): string {
  if (value === null) {
    return "None";
  }
  return value ? "Yes" : "No";
}

export function formatTaskQueueCompletedResultLabel(value: string | null): string {
  return value ?? "None";
}

export function formatTaskQueueCompletedResultStatus(status: string | null): string {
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

export function formatTaskQueueCompletedResultValue(status: string | null): string {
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

export async function fetchTaskQueueCompletedResultView(): Promise<TaskQueueCompletedResultView> {
  return toTaskQueueCompletedResultView(await fetchWorkflowQueue());
}
