import { fetchWorkflowQueue, parseWorkflowQueueItem, type WorkflowQueueRecord } from "./workflowQueue";

export interface TaskQueueOldestView {
  hasItem: boolean;
  reason: string;
  itemCount: number;
  oldestQueueItemId: string | null;
  oldestWorkflowId: string | null;
  oldestTaskId: string | null;
  oldestProjectId: string | null;
  oldestStatus: string | null;
  oldestResult: string | null;
  oldestError: string | null;
}

export function oldestQueueItem(items: WorkflowQueueRecord[]): WorkflowQueueRecord | null {
  if (items.length === 0) {
    return null;
  }
  return items.reduce((oldest, item) => (item.createdAt < oldest.createdAt ? item : oldest));
}

export function toTaskQueueOldestView(items: WorkflowQueueRecord[]): TaskQueueOldestView {
  const oldest = oldestQueueItem(items);
  return {
    hasItem: oldest !== null,
    reason: oldest ? "A workflow queue item is recorded" : "No workflow queue item is recorded",
    itemCount: items.length,
    oldestQueueItemId: oldest ? oldest.id : null,
    oldestWorkflowId: oldest ? oldest.workflowId : null,
    oldestTaskId: oldest ? oldest.taskId : null,
    oldestProjectId: oldest ? oldest.projectId : null,
    oldestStatus: oldest ? oldest.status : null,
    oldestResult: oldest ? oldest.resultStatus : null,
    oldestError: oldest ? oldest.error : null,
  };
}

export function parseTaskQueueOldestView(itemsValue: unknown): TaskQueueOldestView {
  if (!Array.isArray(itemsValue)) {
    throw new Error("Workflow queue response was invalid.");
  }
  return toTaskQueueOldestView(itemsValue.map((item) => parseWorkflowQueueItem(item)));
}

export function formatTaskQueueOldestFlag(value: boolean | null): string {
  if (value === null) {
    return "None";
  }
  return value ? "Yes" : "No";
}

export function formatTaskQueueOldestLabel(value: string | null): string {
  return value ?? "None";
}

export function formatTaskQueueOldestStatus(status: string | null): string {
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

export function formatTaskQueueOldestResult(status: string | null): string {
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

export async function fetchTaskQueueOldestView(): Promise<TaskQueueOldestView> {
  return toTaskQueueOldestView(await fetchWorkflowQueue());
}
