import { fetchTaskWorkflow } from "./workflows";
import { fetchWorkflowQueue, parseWorkflowQueueItem, type WorkflowQueueRecord } from "./workflowQueue";

export interface TaskQueueWorkflowItem {
  id: string;
  workflowId: string;
  taskId: string;
  projectId: string;
  status: string;
  resultStatus: string | null;
  error: string | null;
}

export interface TaskQueueWorkflowItemsView {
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
  items: TaskQueueWorkflowItem[];
}

export function toTaskQueueWorkflowItemsView(
  items: WorkflowQueueRecord[],
  projectId: string,
  taskId: string,
  workflowId: string | null,
): TaskQueueWorkflowItemsView {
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
      items: [],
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
    items: matched.map((item) => ({
      id: item.id,
      workflowId: item.workflowId,
      taskId: item.taskId,
      projectId: item.projectId,
      status: item.status,
      resultStatus: item.resultStatus,
      error: item.error,
    })),
  };
}

export function parseTaskQueueWorkflowItemsView(
  itemsValue: unknown,
  projectId: string,
  taskId: string,
  workflowId: string | null,
): TaskQueueWorkflowItemsView {
  if (!Array.isArray(itemsValue)) {
    throw new Error("Workflow queue response was invalid.");
  }
  return toTaskQueueWorkflowItemsView(itemsValue.map((item) => parseWorkflowQueueItem(item)), projectId, taskId, workflowId);
}

export function formatTaskQueueWorkflowItemsFlag(value: boolean | null): string {
  if (value === null) {
    return "None";
  }
  return value ? "Yes" : "No";
}

export function formatTaskQueueWorkflowItemsLabel(value: string | null): string {
  return value ?? "None";
}

export function formatTaskQueueWorkflowItemsStatus(status: string | null): string {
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

export function formatTaskQueueWorkflowItems(items: TaskQueueWorkflowItem[]): string {
  if (items.length === 0) {
    return "None";
  }
  return items
    .map((item, index) => `${index + 1}. ${formatTaskQueueWorkflowItemsStatus(item.status)} ${item.id}`)
    .join("\n");
}

export async function fetchTaskQueueWorkflowItemsView(projectId: string, taskId: string): Promise<TaskQueueWorkflowItemsView> {
  const workflow = await fetchTaskWorkflow(projectId, taskId);
  return toTaskQueueWorkflowItemsView(await fetchWorkflowQueue(), projectId, taskId, workflow?.id ?? null);
}
