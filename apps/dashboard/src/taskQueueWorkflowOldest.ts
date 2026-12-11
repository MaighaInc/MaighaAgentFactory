import { fetchTaskWorkflow } from "./workflows";
import { fetchWorkflowQueue, parseWorkflowQueueItem, type WorkflowQueueRecord } from "./workflowQueue";

export interface TaskQueueWorkflowOldestView {
  hasItem: boolean;
  reason: string;
  projectId: string;
  taskId: string;
  workflowId: string | null;
  itemCount: number;
  oldestQueueItem: string | null;
  oldestStatus: string | null;
  oldestResult: string | null;
  oldestError: string | null;
  oldestWorkflow: string | null;
  oldestTask: string | null;
  oldestProject: string | null;
}

function oldestItem(items: WorkflowQueueRecord[]): WorkflowQueueRecord | null {
  let oldest: WorkflowQueueRecord | null = null;
  for (const item of items) {
    if (!oldest || item.createdAt < oldest.createdAt) {
      oldest = item;
    }
  }
  return oldest;
}

export function toTaskQueueWorkflowOldestView(
  items: WorkflowQueueRecord[],
  projectId: string,
  taskId: string,
  workflowId: string | null,
): TaskQueueWorkflowOldestView {
  if (!workflowId) {
    return {
      hasItem: false,
      reason: "No workflow is recorded for this task",
      projectId,
      taskId,
      workflowId: null,
      itemCount: 0,
      oldestQueueItem: null,
      oldestStatus: null,
      oldestResult: null,
      oldestError: null,
      oldestWorkflow: null,
      oldestTask: null,
      oldestProject: null,
    };
  }
  const matched = items.filter((item) => item.workflowId === workflowId);
  const oldest = oldestItem(matched);
  return {
    hasItem: oldest !== null,
    reason: oldest ? "A workflow queue item is recorded for this workflow" : "No workflow queue item is recorded for this workflow",
    projectId,
    taskId,
    workflowId,
    itemCount: matched.length,
    oldestQueueItem: oldest?.id ?? null,
    oldestStatus: oldest?.status ?? null,
    oldestResult: oldest?.resultStatus ?? null,
    oldestError: oldest?.error ?? null,
    oldestWorkflow: oldest?.workflowId ?? null,
    oldestTask: oldest?.taskId ?? null,
    oldestProject: oldest?.projectId ?? null,
  };
}

export function parseTaskQueueWorkflowOldestView(
  itemsValue: unknown,
  projectId: string,
  taskId: string,
  workflowId: string | null,
): TaskQueueWorkflowOldestView {
  if (!Array.isArray(itemsValue)) {
    throw new Error("Workflow queue response was invalid.");
  }
  return toTaskQueueWorkflowOldestView(itemsValue.map((item) => parseWorkflowQueueItem(item)), projectId, taskId, workflowId);
}

export function formatTaskQueueWorkflowOldestFlag(value: boolean | null): string {
  if (value === null) {
    return "None";
  }
  return value ? "Yes" : "No";
}

export function formatTaskQueueWorkflowOldestLabel(value: string | null): string {
  return value ?? "None";
}

export function formatTaskQueueWorkflowOldestStatus(status: string | null): string {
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

export function formatTaskQueueWorkflowOldestResult(result: string | null): string {
  if (result === "waiting_for_approval") {
    return "Waiting for approval";
  }
  if (result === "completed") {
    return "Completed";
  }
  if (result === "failed") {
    return "Failed";
  }
  return result ?? "None";
}

export async function fetchTaskQueueWorkflowOldestView(projectId: string, taskId: string): Promise<TaskQueueWorkflowOldestView> {
  const workflow = await fetchTaskWorkflow(projectId, taskId);
  return toTaskQueueWorkflowOldestView(await fetchWorkflowQueue(), projectId, taskId, workflow?.id ?? null);
}
