import { fetchWorkflowQueue, parseWorkflowQueueItem, type WorkflowQueueRecord } from "./workflowQueue";

export interface TaskQueueTaskItem {
  id: string;
  workflowId: string;
  taskId: string;
  projectId: string;
  status: string;
  resultStatus: string | null;
  error: string | null;
}

export interface TaskQueueTaskItemsView {
  hasItems: boolean;
  reason: string;
  projectId: string;
  taskId: string;
  itemCount: number;
  queuedCount: number;
  runningCount: number;
  completedCount: number;
  failedCount: number;
  items: TaskQueueTaskItem[];
}

export function toTaskQueueTaskItemsView(items: WorkflowQueueRecord[], projectId: string, taskId: string): TaskQueueTaskItemsView {
  const matched = items.filter((item) => item.projectId === projectId && item.taskId === taskId);
  return {
    hasItems: matched.length > 0,
    reason: matched.length > 0 ? "Workflow queue items are recorded for this task" : "No workflow queue item is recorded for this task",
    projectId,
    taskId,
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

export function parseTaskQueueTaskItemsView(itemsValue: unknown, projectId: string, taskId: string): TaskQueueTaskItemsView {
  if (!Array.isArray(itemsValue)) {
    throw new Error("Workflow queue response was invalid.");
  }
  return toTaskQueueTaskItemsView(itemsValue.map((item) => parseWorkflowQueueItem(item)), projectId, taskId);
}

export function formatTaskQueueTaskItemsFlag(value: boolean | null): string {
  if (value === null) {
    return "None";
  }
  return value ? "Yes" : "No";
}

export function formatTaskQueueTaskItemsLabel(value: string | null): string {
  return value ?? "None";
}

export function formatTaskQueueTaskItemsStatus(status: string | null): string {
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

export function formatTaskQueueTaskItems(items: TaskQueueTaskItem[]): string {
  if (items.length === 0) {
    return "None";
  }
  return items
    .map((item, index) => `${index + 1}. ${formatTaskQueueTaskItemsStatus(item.status)} ${item.id}`)
    .join("\n");
}

export async function fetchTaskQueueTaskItemsView(projectId: string, taskId: string): Promise<TaskQueueTaskItemsView> {
  return toTaskQueueTaskItemsView(await fetchWorkflowQueue(), projectId, taskId);
}
