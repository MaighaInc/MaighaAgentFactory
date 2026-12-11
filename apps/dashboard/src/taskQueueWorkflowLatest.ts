import { fetchTaskWorkflow } from "./workflows";
import { fetchWorkflowQueue, parseWorkflowQueueItem, type WorkflowQueueRecord } from "./workflowQueue";

export interface TaskQueueWorkflowLatestView {
  hasItem: boolean;
  reason: string;
  projectId: string;
  taskId: string;
  workflowId: string | null;
  itemCount: number;
  latestQueueItem: string | null;
  latestStatus: string | null;
  latestResult: string | null;
  latestError: string | null;
  latestWorkflow: string | null;
  latestTask: string | null;
  latestProject: string | null;
}

function latestItem(items: WorkflowQueueRecord[]): WorkflowQueueRecord | null {
  let latest: WorkflowQueueRecord | null = null;
  for (const item of items) {
    if (!latest || item.updatedAt >= latest.updatedAt) {
      latest = item;
    }
  }
  return latest;
}

export function toTaskQueueWorkflowLatestView(
  items: WorkflowQueueRecord[],
  projectId: string,
  taskId: string,
  workflowId: string | null,
): TaskQueueWorkflowLatestView {
  if (!workflowId) {
    return {
      hasItem: false,
      reason: "No workflow is recorded for this task",
      projectId,
      taskId,
      workflowId: null,
      itemCount: 0,
      latestQueueItem: null,
      latestStatus: null,
      latestResult: null,
      latestError: null,
      latestWorkflow: null,
      latestTask: null,
      latestProject: null,
    };
  }
  const matched = items.filter((item) => item.workflowId === workflowId);
  const latest = latestItem(matched);
  return {
    hasItem: latest !== null,
    reason: latest ? "A workflow queue item is recorded for this workflow" : "No workflow queue item is recorded for this workflow",
    projectId,
    taskId,
    workflowId,
    itemCount: matched.length,
    latestQueueItem: latest?.id ?? null,
    latestStatus: latest?.status ?? null,
    latestResult: latest?.resultStatus ?? null,
    latestError: latest?.error ?? null,
    latestWorkflow: latest?.workflowId ?? null,
    latestTask: latest?.taskId ?? null,
    latestProject: latest?.projectId ?? null,
  };
}

export function parseTaskQueueWorkflowLatestView(
  itemsValue: unknown,
  projectId: string,
  taskId: string,
  workflowId: string | null,
): TaskQueueWorkflowLatestView {
  if (!Array.isArray(itemsValue)) {
    throw new Error("Workflow queue response was invalid.");
  }
  return toTaskQueueWorkflowLatestView(itemsValue.map((item) => parseWorkflowQueueItem(item)), projectId, taskId, workflowId);
}

export function formatTaskQueueWorkflowLatestFlag(value: boolean | null): string {
  if (value === null) {
    return "None";
  }
  return value ? "Yes" : "No";
}

export function formatTaskQueueWorkflowLatestLabel(value: string | null): string {
  return value ?? "None";
}

export function formatTaskQueueWorkflowLatestStatus(status: string | null): string {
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

export function formatTaskQueueWorkflowLatestResult(result: string | null): string {
  if (result === "waiting_for_approval") {
    return "Waiting for approval";
  }
  if (result === "failed") {
    return "Failed";
  }
  if (result === "completed") {
    return "Completed";
  }
  return result ?? "None";
}

export async function fetchTaskQueueWorkflowLatestView(projectId: string, taskId: string): Promise<TaskQueueWorkflowLatestView> {
  const workflow = await fetchTaskWorkflow(projectId, taskId);
  return toTaskQueueWorkflowLatestView(await fetchWorkflowQueue(), projectId, taskId, workflow?.id ?? null);
}
