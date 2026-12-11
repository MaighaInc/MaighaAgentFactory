import { fetchTaskWorkflow } from "./workflows";
import { fetchWorkflowQueue, parseWorkflowQueueItem, type WorkflowQueueRecord } from "./workflowQueue";
import { latestCompletedItem } from "./taskQueueCompleted";

export interface TaskQueueWorkflowCompletedResultView {
  hasResult: boolean;
  reason: string;
  projectId: string;
  taskId: string;
  workflowId: string | null;
  completedCount: number;
  completedResult: string | null;
  completedQueueItem: string | null;
  completedStatus: string | null;
  completedError: string | null;
  completedWorkflow: string | null;
  completedTask: string | null;
  completedProject: string | null;
}

export function toTaskQueueWorkflowCompletedResultView(
  items: WorkflowQueueRecord[],
  projectId: string,
  taskId: string,
  workflowId: string | null,
): TaskQueueWorkflowCompletedResultView {
  if (!workflowId) {
    return {
      hasResult: false,
      reason: "No workflow is recorded for this task",
      projectId,
      taskId,
      workflowId: null,
      completedCount: 0,
      completedResult: null,
      completedQueueItem: null,
      completedStatus: null,
      completedError: null,
      completedWorkflow: null,
      completedTask: null,
      completedProject: null,
    };
  }
  const matched = items.filter((item) => item.workflowId === workflowId);
  const latest = latestCompletedItem(matched);
  const result = latest?.resultStatus ?? null;
  const hasResult = typeof result === "string" && result.length > 0;
  return {
    hasResult,
    reason: hasResult
      ? "A completed workflow queue result is recorded for this workflow"
      : "No completed workflow queue result is recorded for this workflow",
    projectId,
    taskId,
    workflowId,
    completedCount: matched.filter((item) => item.status === "completed").length,
    completedResult: hasResult ? result : null,
    completedQueueItem: latest?.id ?? null,
    completedStatus: latest?.status ?? null,
    completedError: latest?.error ?? null,
    completedWorkflow: latest?.workflowId ?? null,
    completedTask: latest?.taskId ?? null,
    completedProject: latest?.projectId ?? null,
  };
}

export function parseTaskQueueWorkflowCompletedResultView(
  itemsValue: unknown,
  projectId: string,
  taskId: string,
  workflowId: string | null,
): TaskQueueWorkflowCompletedResultView {
  if (!Array.isArray(itemsValue)) {
    throw new Error("Workflow queue response was invalid.");
  }
  return toTaskQueueWorkflowCompletedResultView(
    itemsValue.map((item) => parseWorkflowQueueItem(item)),
    projectId,
    taskId,
    workflowId,
  );
}

export function formatTaskQueueWorkflowCompletedResultFlag(value: boolean | null): string {
  if (value === null) {
    return "None";
  }
  return value ? "Yes" : "No";
}

export function formatTaskQueueWorkflowCompletedResultLabel(value: string | null): string {
  return value ?? "None";
}

export function formatTaskQueueWorkflowCompletedResultStatus(status: string | null): string {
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

export function formatTaskQueueWorkflowCompletedResultValue(result: string | null): string {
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

export async function fetchTaskQueueWorkflowCompletedResultView(
  projectId: string,
  taskId: string,
): Promise<TaskQueueWorkflowCompletedResultView> {
  const workflow = await fetchTaskWorkflow(projectId, taskId);
  return toTaskQueueWorkflowCompletedResultView(await fetchWorkflowQueue(), projectId, taskId, workflow?.id ?? null);
}
