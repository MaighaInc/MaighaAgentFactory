import { fetchTaskWorkflow } from "./workflows";
import { fetchWorkflowQueue, parseWorkflowQueueItem, type WorkflowQueueRecord } from "./workflowQueue";

export interface TaskQueueWorkflowEmptyView {
  empty: boolean;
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

export function toTaskQueueWorkflowEmptyView(
  items: WorkflowQueueRecord[],
  projectId: string,
  taskId: string,
  workflowId: string | null,
): TaskQueueWorkflowEmptyView {
  if (!workflowId) {
    return {
      empty: true,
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
  const queuedCount = matched.filter((item) => item.status === "queued").length;
  const runningCount = matched.filter((item) => item.status === "running").length;
  const empty = queuedCount === 0 && runningCount === 0;
  return {
    empty,
    reason: empty ? "The selected workflow queue is empty" : "The selected workflow queue is not empty",
    projectId,
    taskId,
    workflowId,
    itemCount: matched.length,
    queuedCount,
    runningCount,
    completedCount: matched.filter((item) => item.status === "completed").length,
    failedCount: matched.filter((item) => item.status === "failed").length,
  };
}

export function parseTaskQueueWorkflowEmptyView(
  itemsValue: unknown,
  projectId: string,
  taskId: string,
  workflowId: string | null,
): TaskQueueWorkflowEmptyView {
  if (!Array.isArray(itemsValue)) {
    throw new Error("Workflow queue response was invalid.");
  }
  return toTaskQueueWorkflowEmptyView(itemsValue.map((item) => parseWorkflowQueueItem(item)), projectId, taskId, workflowId);
}

export function formatTaskQueueWorkflowEmptyFlag(value: boolean | null): string {
  if (value === null) {
    return "None";
  }
  return value ? "Yes" : "No";
}

export function formatTaskQueueWorkflowEmptyLabel(value: string | null): string {
  return value ?? "None";
}

export async function fetchTaskQueueWorkflowEmptyView(projectId: string, taskId: string): Promise<TaskQueueWorkflowEmptyView> {
  const workflow = await fetchTaskWorkflow(projectId, taskId);
  return toTaskQueueWorkflowEmptyView(await fetchWorkflowQueue(), projectId, taskId, workflow?.id ?? null);
}
