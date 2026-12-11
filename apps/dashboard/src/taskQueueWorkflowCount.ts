import { fetchTaskWorkflow } from "./workflows";
import { fetchWorkflowQueue, parseWorkflowQueueItem, type WorkflowQueueRecord } from "./workflowQueue";

export interface TaskQueueWorkflowCountView {
  hasItems: boolean;
  reason: string;
  projectId: string;
  taskId: string;
  workflowId: string | null;
  itemCount: number;
  queuedCount: number;
  runningCount: number;
  completedCount: number;
  failedCount: number;
}

export function toTaskQueueWorkflowCountView(
  items: WorkflowQueueRecord[],
  projectId: string,
  taskId: string,
  workflowId: string | null,
): TaskQueueWorkflowCountView {
  if (!workflowId) {
    return {
      hasItems: false,
      reason: "No workflow is recorded for this task",
      projectId,
      taskId,
      workflowId: null,
      itemCount: 0,
      queuedCount: 0,
      runningCount: 0,
      completedCount: 0,
      failedCount: 0,
    };
  }
  const matched = items.filter((item) => item.workflowId === workflowId);
  return {
    hasItems: matched.length > 0,
    reason: matched.length > 0 ? "Workflow queue items are recorded for this workflow" : "No workflow queue item is recorded for this workflow",
    projectId,
    taskId,
    workflowId,
    itemCount: matched.length,
    queuedCount: matched.filter((item) => item.status === "queued").length,
    runningCount: matched.filter((item) => item.status === "running").length,
    completedCount: matched.filter((item) => item.status === "completed").length,
    failedCount: matched.filter((item) => item.status === "failed").length,
  };
}

export function parseTaskQueueWorkflowCountView(
  itemsValue: unknown,
  projectId: string,
  taskId: string,
  workflowId: string | null,
): TaskQueueWorkflowCountView {
  if (!Array.isArray(itemsValue)) {
    throw new Error("Workflow queue response was invalid.");
  }
  return toTaskQueueWorkflowCountView(itemsValue.map((item) => parseWorkflowQueueItem(item)), projectId, taskId, workflowId);
}

export function formatTaskQueueWorkflowCountFlag(value: boolean | null): string {
  if (value === null) {
    return "None";
  }
  return value ? "Yes" : "No";
}

export function formatTaskQueueWorkflowCountLabel(value: string | null): string {
  return value ?? "None";
}

export async function fetchTaskQueueWorkflowCountView(projectId: string, taskId: string): Promise<TaskQueueWorkflowCountView> {
  const workflow = await fetchTaskWorkflow(projectId, taskId);
  return toTaskQueueWorkflowCountView(await fetchWorkflowQueue(), projectId, taskId, workflow?.id ?? null);
}
