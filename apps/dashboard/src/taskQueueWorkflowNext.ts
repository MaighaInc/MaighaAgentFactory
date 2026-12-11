import { fetchTaskWorkflow } from "./workflows";
import { fetchWorkflowQueue, parseWorkflowQueueItem, type WorkflowQueueRecord } from "./workflowQueue";
import { nextQueuedItem } from "./taskQueueProcess";

export interface TaskQueueWorkflowNextView {
  hasNext: boolean;
  reason: string;
  projectId: string;
  taskId: string;
  workflowId: string | null;
  queuedCount: number;
  nextQueueItem: string | null;
  nextStatus: string | null;
  nextResult: string | null;
  nextError: string | null;
  nextWorkflow: string | null;
  nextTask: string | null;
  nextProject: string | null;
}

export function toTaskQueueWorkflowNextView(
  items: WorkflowQueueRecord[],
  projectId: string,
  taskId: string,
  workflowId: string | null,
): TaskQueueWorkflowNextView {
  if (!workflowId) {
    return {
      hasNext: false,
      reason: "No workflow is recorded for this task",
      projectId,
      taskId,
      workflowId: null,
      queuedCount: 0,
      nextQueueItem: null,
      nextStatus: null,
      nextResult: null,
      nextError: null,
      nextWorkflow: null,
      nextTask: null,
      nextProject: null,
    };
  }
  const matched = items.filter((item) => item.workflowId === workflowId);
  const next = nextQueuedItem(matched);
  return {
    hasNext: next !== null,
    reason: next ? "A queued workflow item is next for this workflow" : "No queued workflow item is next for this workflow",
    projectId,
    taskId,
    workflowId,
    queuedCount: matched.filter((item) => item.status === "queued").length,
    nextQueueItem: next?.id ?? null,
    nextStatus: next?.status ?? null,
    nextResult: next?.resultStatus ?? null,
    nextError: next?.error ?? null,
    nextWorkflow: next?.workflowId ?? null,
    nextTask: next?.taskId ?? null,
    nextProject: next?.projectId ?? null,
  };
}

export function parseTaskQueueWorkflowNextView(
  itemsValue: unknown,
  projectId: string,
  taskId: string,
  workflowId: string | null,
): TaskQueueWorkflowNextView {
  if (!Array.isArray(itemsValue)) {
    throw new Error("Workflow queue response was invalid.");
  }
  return toTaskQueueWorkflowNextView(itemsValue.map((item) => parseWorkflowQueueItem(item)), projectId, taskId, workflowId);
}

export function formatTaskQueueWorkflowNextFlag(value: boolean | null): string {
  if (value === null) {
    return "None";
  }
  return value ? "Yes" : "No";
}

export function formatTaskQueueWorkflowNextLabel(value: string | null): string {
  return value ?? "None";
}

export function formatTaskQueueWorkflowNextStatus(status: string | null): string {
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

export function formatTaskQueueWorkflowNextResult(result: string | null): string {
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

export async function fetchTaskQueueWorkflowNextView(projectId: string, taskId: string): Promise<TaskQueueWorkflowNextView> {
  const workflow = await fetchTaskWorkflow(projectId, taskId);
  return toTaskQueueWorkflowNextView(await fetchWorkflowQueue(), projectId, taskId, workflow?.id ?? null);
}
