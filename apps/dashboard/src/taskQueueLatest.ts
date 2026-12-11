import { fetchWorkflowQueue, parseWorkflowQueueItem, type WorkflowQueueRecord } from "./workflowQueue";

export interface TaskQueueLatestView {
  hasItem: boolean;
  reason: string;
  itemCount: number;
  latestQueueItemId: string | null;
  latestWorkflowId: string | null;
  latestTaskId: string | null;
  latestProjectId: string | null;
  latestStatus: string | null;
  latestResult: string | null;
  latestError: string | null;
}

export function latestQueueItem(items: WorkflowQueueRecord[]): WorkflowQueueRecord | null {
  if (items.length === 0) {
    return null;
  }
  return items.reduce((latest, item) => (item.updatedAt >= latest.updatedAt ? item : latest));
}

export function toTaskQueueLatestView(items: WorkflowQueueRecord[]): TaskQueueLatestView {
  const latest = latestQueueItem(items);
  return {
    hasItem: latest !== null,
    reason: latest ? "A workflow queue item is recorded" : "No workflow queue item is recorded",
    itemCount: items.length,
    latestQueueItemId: latest ? latest.id : null,
    latestWorkflowId: latest ? latest.workflowId : null,
    latestTaskId: latest ? latest.taskId : null,
    latestProjectId: latest ? latest.projectId : null,
    latestStatus: latest ? latest.status : null,
    latestResult: latest ? latest.resultStatus : null,
    latestError: latest ? latest.error : null,
  };
}

export function parseTaskQueueLatestView(itemsValue: unknown): TaskQueueLatestView {
  if (!Array.isArray(itemsValue)) {
    throw new Error("Workflow queue response was invalid.");
  }
  return toTaskQueueLatestView(itemsValue.map((item) => parseWorkflowQueueItem(item)));
}

export function formatTaskQueueLatestFlag(value: boolean | null): string {
  if (value === null) {
    return "None";
  }
  return value ? "Yes" : "No";
}

export function formatTaskQueueLatestLabel(value: string | null): string {
  return value ?? "None";
}

export function formatTaskQueueLatestStatus(status: string | null): string {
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

export function formatTaskQueueLatestResult(status: string | null): string {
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

export async function fetchTaskQueueLatestView(): Promise<TaskQueueLatestView> {
  return toTaskQueueLatestView(await fetchWorkflowQueue());
}
