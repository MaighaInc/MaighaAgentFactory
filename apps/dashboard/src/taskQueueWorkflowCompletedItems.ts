import { fetchTaskWorkflow } from "./workflows";
import { fetchWorkflowQueue, parseWorkflowQueueItem, type WorkflowQueueRecord } from "./workflowQueue";

export interface TaskQueueWorkflowCompletedItem {
  id: string;
  workflowId: string;
  taskId: string;
  projectId: string;
  status: string;
  resultStatus: string | null;
  error: string | null;
}

export interface TaskQueueWorkflowCompletedItemsView {
  hasCompleted: boolean;
  reason: string;
  projectId: string;
  taskId: string;
  workflowId: string | null;
  itemCount: number;
  completedCount: number;
  firstQueueItem: string | null;
  lastQueueItem: string | null;
  items: TaskQueueWorkflowCompletedItem[];
}

export function toTaskQueueWorkflowCompletedItemsView(
  items: WorkflowQueueRecord[],
  projectId: string,
  taskId: string,
  workflowId: string | null,
): TaskQueueWorkflowCompletedItemsView {
  if (!workflowId) {
    return {
      hasCompleted: false,
      reason: "No workflow is recorded for this task",
      projectId,
      taskId,
      workflowId: null,
      itemCount: 0,
      completedCount: 0,
      firstQueueItem: null,
      lastQueueItem: null,
      items: [],
    };
  }
  const matched = items.filter((item) => item.workflowId === workflowId);
  const completed = matched.filter((item) => item.status === "completed");
  return {
    hasCompleted: completed.length > 0,
    reason: completed.length > 0
      ? "Completed workflow queue items are recorded for this workflow"
      : "No completed workflow queue item is recorded for this workflow",
    projectId,
    taskId,
    workflowId,
    itemCount: matched.length,
    completedCount: completed.length,
    firstQueueItem: completed[0]?.id ?? null,
    lastQueueItem: completed.at(-1)?.id ?? null,
    items: completed.map((item) => ({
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

export function parseTaskQueueWorkflowCompletedItemsView(
  itemsValue: unknown,
  projectId: string,
  taskId: string,
  workflowId: string | null,
): TaskQueueWorkflowCompletedItemsView {
  if (!Array.isArray(itemsValue)) {
    throw new Error("Workflow queue response was invalid.");
  }
  return toTaskQueueWorkflowCompletedItemsView(
    itemsValue.map((item) => parseWorkflowQueueItem(item)),
    projectId,
    taskId,
    workflowId,
  );
}

export function formatTaskQueueWorkflowCompletedItemsFlag(value: boolean | null): string {
  if (value === null) {
    return "None";
  }
  return value ? "Yes" : "No";
}

export function formatTaskQueueWorkflowCompletedItemsLabel(value: string | null): string {
  return value ?? "None";
}

export function formatTaskQueueWorkflowCompletedItemsStatus(status: string | null): string {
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

export function formatTaskQueueWorkflowCompletedItemsResult(status: string | null): string {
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

export function formatTaskQueueWorkflowCompletedItems(items: TaskQueueWorkflowCompletedItem[]): string {
  if (items.length === 0) {
    return "None";
  }
  return items
    .map((item, index) => `${index + 1}. ${formatTaskQueueWorkflowCompletedItemsStatus(item.status)} ${formatTaskQueueWorkflowCompletedItemsResult(item.resultStatus)} ${item.id}`)
    .join("\n");
}

export async function fetchTaskQueueWorkflowCompletedItemsView(
  projectId: string,
  taskId: string,
): Promise<TaskQueueWorkflowCompletedItemsView> {
  const workflow = await fetchTaskWorkflow(projectId, taskId);
  return toTaskQueueWorkflowCompletedItemsView(await fetchWorkflowQueue(), projectId, taskId, workflow?.id ?? null);
}
