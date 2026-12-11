import { fetchWorkflowQueue, parseWorkflowQueueItem, type WorkflowQueueRecord } from "./workflowQueue";

export interface TaskQueueOrderItem {
  id: string;
  workflowId: string;
  taskId: string;
  projectId: string;
  status: string;
  resultStatus: string | null;
  error: string | null;
}

export interface TaskQueueOrderView {
  hasItems: boolean;
  reason: string;
  itemCount: number;
  firstQueueItemId: string | null;
  lastQueueItemId: string | null;
  items: TaskQueueOrderItem[];
}

export function toTaskQueueOrderView(items: WorkflowQueueRecord[]): TaskQueueOrderView {
  return {
    hasItems: items.length > 0,
    reason: items.length > 0 ? "Workflow queue items are listed in submission order" : "No workflow queue item is recorded",
    itemCount: items.length,
    firstQueueItemId: items[0]?.id ?? null,
    lastQueueItemId: items.at(-1)?.id ?? null,
    items: items.map((item) => ({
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

export function parseTaskQueueOrderView(itemsValue: unknown): TaskQueueOrderView {
  if (!Array.isArray(itemsValue)) {
    throw new Error("Workflow queue response was invalid.");
  }
  return toTaskQueueOrderView(itemsValue.map((item) => parseWorkflowQueueItem(item)));
}

export function formatTaskQueueOrderFlag(value: boolean | null): string {
  if (value === null) {
    return "None";
  }
  return value ? "Yes" : "No";
}

export function formatTaskQueueOrderLabel(value: string | null): string {
  return value ?? "None";
}

export function formatTaskQueueOrderStatus(status: string | null): string {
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

export function formatTaskQueueOrderResult(status: string | null): string {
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

export function formatTaskQueueOrderItems(items: TaskQueueOrderItem[]): string {
  if (items.length === 0) {
    return "None";
  }
  return items
    .map((item, index) => `${index + 1}. ${formatTaskQueueOrderStatus(item.status)} ${item.id}`)
    .join("\n");
}

export async function fetchTaskQueueOrderView(): Promise<TaskQueueOrderView> {
  return toTaskQueueOrderView(await fetchWorkflowQueue());
}
