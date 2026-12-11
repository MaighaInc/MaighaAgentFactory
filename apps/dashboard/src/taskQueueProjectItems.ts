import { fetchWorkflowQueue, parseWorkflowQueueItem, type WorkflowQueueRecord } from "./workflowQueue";

export interface TaskQueueProjectItem {
  id: string;
  workflowId: string;
  taskId: string;
  projectId: string;
  status: string;
  resultStatus: string | null;
  error: string | null;
}

export interface TaskQueueProjectItemsView {
  hasItems: boolean;
  reason: string;
  projectId: string;
  itemCount: number;
  queuedCount: number;
  runningCount: number;
  completedCount: number;
  failedCount: number;
  items: TaskQueueProjectItem[];
}

export function toTaskQueueProjectItemsView(items: WorkflowQueueRecord[], projectId: string): TaskQueueProjectItemsView {
  const matched = items.filter((item) => item.projectId === projectId);
  return {
    hasItems: matched.length > 0,
    reason: matched.length > 0 ? "Workflow queue items are recorded for this project" : "No workflow queue item is recorded for this project",
    projectId,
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

export function parseTaskQueueProjectItemsView(itemsValue: unknown, projectId: string): TaskQueueProjectItemsView {
  if (!Array.isArray(itemsValue)) {
    throw new Error("Workflow queue response was invalid.");
  }
  return toTaskQueueProjectItemsView(itemsValue.map((item) => parseWorkflowQueueItem(item)), projectId);
}

export function formatTaskQueueProjectItemsFlag(value: boolean | null): string {
  if (value === null) {
    return "None";
  }
  return value ? "Yes" : "No";
}

export function formatTaskQueueProjectItemsLabel(value: string | null): string {
  return value ?? "None";
}

export function formatTaskQueueProjectItemsStatus(status: string | null): string {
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

export function formatTaskQueueProjectItems(items: TaskQueueProjectItem[]): string {
  if (items.length === 0) {
    return "None";
  }
  return items
    .map((item, index) => `${index + 1}. ${formatTaskQueueProjectItemsStatus(item.status)} ${item.id}`)
    .join("\n");
}

export async function fetchTaskQueueProjectItemsView(projectId: string): Promise<TaskQueueProjectItemsView> {
  return toTaskQueueProjectItemsView(await fetchWorkflowQueue(), projectId);
}
