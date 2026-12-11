import { fetchTaskWorkflow } from "./workflows";
import { fetchWorkflowQueue, parseWorkflowQueueItem, type WorkflowQueueRecord } from "./workflowQueue";
import { latestFailedItem } from "./taskQueueFailed";

export interface TaskQueueWorkflowFailedErrorView {
  hasError: boolean;
  reason: string;
  projectId: string;
  taskId: string;
  workflowId: string | null;
  failedCount: number;
  failedError: string | null;
  failedQueueItem: string | null;
  failedStatus: string | null;
  failedResult: string | null;
  failedWorkflow: string | null;
  failedTask: string | null;
  failedProject: string | null;
}

export function toTaskQueueWorkflowFailedErrorView(
  items: WorkflowQueueRecord[],
  projectId: string,
  taskId: string,
  workflowId: string | null,
): TaskQueueWorkflowFailedErrorView {
  if (!workflowId) {
    return {
      hasError: false,
      reason: "No workflow is recorded for this task",
      projectId,
      taskId,
      workflowId: null,
      failedCount: 0,
      failedError: null,
      failedQueueItem: null,
      failedStatus: null,
      failedResult: null,
      failedWorkflow: null,
      failedTask: null,
      failedProject: null,
    };
  }
  const matched = items.filter((item) => item.workflowId === workflowId);
  const latest = latestFailedItem(matched);
  const error = latest?.error ?? null;
  const hasError = typeof error === "string" && error.length > 0;
  return {
    hasError,
    reason: hasError
      ? "A failed workflow queue error is recorded for this workflow"
      : "No failed workflow queue error is recorded for this workflow",
    projectId,
    taskId,
    workflowId,
    failedCount: matched.filter((item) => item.status === "failed").length,
    failedError: hasError ? error : null,
    failedQueueItem: latest?.id ?? null,
    failedStatus: latest?.status ?? null,
    failedResult: latest?.resultStatus ?? null,
    failedWorkflow: latest?.workflowId ?? null,
    failedTask: latest?.taskId ?? null,
    failedProject: latest?.projectId ?? null,
  };
}

export function parseTaskQueueWorkflowFailedErrorView(
  itemsValue: unknown,
  projectId: string,
  taskId: string,
  workflowId: string | null,
): TaskQueueWorkflowFailedErrorView {
  if (!Array.isArray(itemsValue)) {
    throw new Error("Workflow queue response was invalid.");
  }
  return toTaskQueueWorkflowFailedErrorView(
    itemsValue.map((item) => parseWorkflowQueueItem(item)),
    projectId,
    taskId,
    workflowId,
  );
}

export function formatTaskQueueWorkflowFailedErrorFlag(value: boolean | null): string {
  if (value === null) {
    return "None";
  }
  return value ? "Yes" : "No";
}

export function formatTaskQueueWorkflowFailedErrorLabel(value: string | null): string {
  return value ?? "None";
}

export function formatTaskQueueWorkflowFailedErrorStatus(status: string | null): string {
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

export function formatTaskQueueWorkflowFailedErrorResult(result: string | null): string {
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

export async function fetchTaskQueueWorkflowFailedErrorView(
  projectId: string,
  taskId: string,
): Promise<TaskQueueWorkflowFailedErrorView> {
  const workflow = await fetchTaskWorkflow(projectId, taskId);
  return toTaskQueueWorkflowFailedErrorView(await fetchWorkflowQueue(), projectId, taskId, workflow?.id ?? null);
}
