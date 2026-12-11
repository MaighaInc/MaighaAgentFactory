import { fetchTaskWorkflow } from "./workflows";
import { fetchWorkflowQueue, parseWorkflowQueueItem, type WorkflowQueueRecord } from "./workflowQueue";
import { runningQueueItem } from "./taskQueueRunning";

export interface TaskQueueWorkflowRunningView {
  hasRunning: boolean;
  reason: string;
  projectId: string;
  taskId: string;
  workflowId: string | null;
  runningCount: number;
  queuedCount: number;
  runningQueueItem: string | null;
  runningStatus: string | null;
  runningResult: string | null;
  runningError: string | null;
  runningWorkflow: string | null;
  runningTask: string | null;
  runningProject: string | null;
}

export function toTaskQueueWorkflowRunningView(
  items: WorkflowQueueRecord[],
  projectId: string,
  taskId: string,
  workflowId: string | null,
): TaskQueueWorkflowRunningView {
  if (!workflowId) {
    return {
      hasRunning: false,
      reason: "No workflow is recorded for this task",
      projectId,
      taskId,
      workflowId: null,
      runningCount: 0,
      queuedCount: 0,
      runningQueueItem: null,
      runningStatus: null,
      runningResult: null,
      runningError: null,
      runningWorkflow: null,
      runningTask: null,
      runningProject: null,
    };
  }
  const matched = items.filter((item) => item.workflowId === workflowId);
  const current = runningQueueItem(matched);
  return {
    hasRunning: current !== null,
    reason: current ? "A workflow queue item is running for this workflow" : "No workflow queue item is running for this workflow",
    projectId,
    taskId,
    workflowId,
    runningCount: matched.filter((item) => item.status === "running").length,
    queuedCount: matched.filter((item) => item.status === "queued").length,
    runningQueueItem: current?.id ?? null,
    runningStatus: current?.status ?? null,
    runningResult: current?.resultStatus ?? null,
    runningError: current?.error ?? null,
    runningWorkflow: current?.workflowId ?? null,
    runningTask: current?.taskId ?? null,
    runningProject: current?.projectId ?? null,
  };
}

export function parseTaskQueueWorkflowRunningView(
  itemsValue: unknown,
  projectId: string,
  taskId: string,
  workflowId: string | null,
): TaskQueueWorkflowRunningView {
  if (!Array.isArray(itemsValue)) {
    throw new Error("Workflow queue response was invalid.");
  }
  return toTaskQueueWorkflowRunningView(itemsValue.map((item) => parseWorkflowQueueItem(item)), projectId, taskId, workflowId);
}

export function formatTaskQueueWorkflowRunningFlag(value: boolean | null): string {
  if (value === null) {
    return "None";
  }
  return value ? "Yes" : "No";
}

export function formatTaskQueueWorkflowRunningLabel(value: string | null): string {
  return value ?? "None";
}

export function formatTaskQueueWorkflowRunningStatus(status: string | null): string {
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

export function formatTaskQueueWorkflowRunningResult(result: string | null): string {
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

export async function fetchTaskQueueWorkflowRunningView(projectId: string, taskId: string): Promise<TaskQueueWorkflowRunningView> {
  const workflow = await fetchTaskWorkflow(projectId, taskId);
  return toTaskQueueWorkflowRunningView(await fetchWorkflowQueue(), projectId, taskId, workflow?.id ?? null);
}
