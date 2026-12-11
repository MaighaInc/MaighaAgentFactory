import { fetchTaskWorkflow } from "./workflows";
import { fetchWorkflowQueue, parseWorkflowQueueItem, type WorkflowQueueRecord } from "./workflowQueue";

export interface TaskQueueWorkflowQueuedItem {
  id: string;
  workflowId: string;
  taskId: string;
  projectId: string;
  status: string;
  resultStatus: string | null;
  error: string | null;
}

export interface TaskQueueWorkflowQueuedItemsView {
  hasQueued: boolean;
  reason: string;
  projectId: string;
  taskId: string;
  workflowId: string | null;
  itemCount: number;
  queuedCount: number;
  firstQueueItem: string | null;
  lastQueueItem: string | null;
  items: TaskQueueWorkflowQueuedItem[];
}

export function toTaskQueueWorkflowQueuedItemsView(
  items: WorkflowQueueRecord[],
  projectId: string,
  taskId: string,
  workflowId: string | null,
): TaskQueueWorkflowQueuedItemsView {
  if (!workflowId) {
    return {
      hasQueued: false,
      reason: "No workflow is recorded for this task",
      projectId,
      taskId,
      workflowId: null,
      itemCount: 0,
      queuedCount: 0,
      firstQueueItem: null,
      lastQueueItem: null,
      items: [],
    };
  }
  const matched = items.filter((item) => item.workflowId === workflowId);
  const queued = matched.filter((item) => item.status === "queued");
  return {
    hasQueued: queued.length > 0,
    reason: queued.length > 0
      ? "Queued workflow queue items are recorded for this workflow"
      : "No queued workflow queue item is recorded for this workflow",
    projectId,
    taskId,
    workflowId,
    itemCount: matched.length,
    queuedCount: queued.length,
    firstQueueItem: queued[0]?.id ?? null,
    lastQueueItem: queued.at(-1)?.id ?? null,
    items: queued.map((item) => ({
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

export function parseTaskQueueWorkflowQueuedItemsView(
  itemsValue: unknown,
  projectId: string,
  taskId: string,
  workflowId: string | null,
): TaskQueueWorkflowQueuedItemsView {
  if (!Array.isArray(itemsValue)) {
    throw new Error("Workflow queue response was invalid.");
  }
  return toTaskQueueWorkflowQueuedItemsView(
    itemsValue.map((item) => parseWorkflowQueueItem(item)),
    projectId,
    taskId,
    workflowId,
  );
}

export function formatTaskQueueWorkflowQueuedItemsFlag(value: boolean | null): string {
  if (value === null) {
    return "None";
  }
  return value ? "Yes" : "No";
}

export function formatTaskQueueWorkflowQueuedItemsLabel(value: string | null): string {
  return value ?? "None";
}

export function formatTaskQueueWorkflowQueuedItemsStatus(status: string | null): string {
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

export function formatTaskQueueWorkflowQueuedItems(items: TaskQueueWorkflowQueuedItem[]): string {
  if (items.length === 0) {
    return "None";
  }
  return items
    .map((item, index) => `${index + 1}. ${formatTaskQueueWorkflowQueuedItemsStatus(item.status)} ${item.id}`)
    .join("\n");
}

export async function fetchTaskQueueWorkflowQueuedItemsView(
  projectId: string,
  taskId: string,
): Promise<TaskQueueWorkflowQueuedItemsView> {
  const workflow = await fetchTaskWorkflow(projectId, taskId);
  return toTaskQueueWorkflowQueuedItemsView(await fetchWorkflowQueue(), projectId, taskId, workflow?.id ?? null);
}
