import { latestQueueItem } from "./taskQueueLatest";
import {
  fetchWorkflowQueue,
  fetchWorkflowQueueItem,
  parseWorkflowQueueItem,
  type WorkflowQueueRecord,
} from "./workflowQueue";

export interface TaskQueueItemByIdView {
  hasItem: boolean;
  reason: string;
  requestedId: string | null;
  queueItemId: string | null;
  workflowId: string | null;
  taskId: string | null;
  projectId: string | null;
  status: string | null;
  resultStatus: string | null;
  error: string | null;
}

export function normalizeQueueItemId(value: string): string {
  return value.trim();
}

export function toTaskQueueItemByIdView(item: WorkflowQueueRecord | null, requestedId: string | null): TaskQueueItemByIdView {
  if (!item) {
    return {
      hasItem: false,
      reason: "No workflow queue item is recorded",
      requestedId,
      queueItemId: null,
      workflowId: null,
      taskId: null,
      projectId: null,
      status: null,
      resultStatus: null,
      error: null,
    };
  }
  return {
    hasItem: true,
    reason: "A workflow queue item is recorded for this id",
    requestedId: requestedId ?? item.id,
    queueItemId: item.id,
    workflowId: item.workflowId,
    taskId: item.taskId,
    projectId: item.projectId,
    status: item.status,
    resultStatus: item.resultStatus,
    error: item.error,
  };
}

export function parseTaskQueueItemByIdView(value: unknown, requestedId: string | null = null): TaskQueueItemByIdView {
  if (value === null) {
    return toTaskQueueItemByIdView(null, requestedId);
  }
  return toTaskQueueItemByIdView(parseWorkflowQueueItem(value), requestedId);
}

export function formatTaskQueueItemByIdFlag(value: boolean | null): string {
  if (value === null) {
    return "None";
  }
  return value ? "Yes" : "No";
}

export function formatTaskQueueItemByIdLabel(value: string | null): string {
  return value ?? "None";
}

export function formatTaskQueueItemByIdStatus(status: string | null): string {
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

export function formatTaskQueueItemByIdResult(status: string | null): string {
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

export async function fetchTaskQueueItemByIdView(id?: string): Promise<TaskQueueItemByIdView> {
  const requested = normalizeQueueItemId(id ?? "");
  if (requested !== "") {
    return toTaskQueueItemByIdView(await fetchWorkflowQueueItem(requested), requested);
  }
  const latest = latestQueueItem(await fetchWorkflowQueue());
  if (!latest) {
    return toTaskQueueItemByIdView(null, null);
  }
  return toTaskQueueItemByIdView(await fetchWorkflowQueueItem(latest.id), latest.id);
}
