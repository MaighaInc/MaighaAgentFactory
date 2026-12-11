import { fetchWorkflowQueue, parseWorkflowQueueItem, type WorkflowQueueRecord } from "./workflowQueue";

export interface TaskQueueCountView {
  hasItems: boolean;
  reason: string;
  itemCount: number;
  queuedCount: number;
  runningCount: number;
  completedCount: number;
  failedCount: number;
}

export function toTaskQueueCountView(items: WorkflowQueueRecord[]): TaskQueueCountView {
  const queuedCount = items.filter((item) => item.status === "queued").length;
  const runningCount = items.filter((item) => item.status === "running").length;
  const completedCount = items.filter((item) => item.status === "completed").length;
  const failedCount = items.filter((item) => item.status === "failed").length;
  return {
    hasItems: items.length > 0,
    reason: items.length > 0 ? "Workflow queue items are recorded" : "No workflow queue item is recorded",
    itemCount: items.length,
    queuedCount,
    runningCount,
    completedCount,
    failedCount,
  };
}

export function parseTaskQueueCountView(itemsValue: unknown): TaskQueueCountView {
  if (!Array.isArray(itemsValue)) {
    throw new Error("Workflow queue response was invalid.");
  }
  return toTaskQueueCountView(itemsValue.map((item) => parseWorkflowQueueItem(item)));
}

export function formatTaskQueueCountFlag(value: boolean | null): string {
  if (value === null) {
    return "None";
  }
  return value ? "Yes" : "No";
}

export async function fetchTaskQueueCountView(): Promise<TaskQueueCountView> {
  return toTaskQueueCountView(await fetchWorkflowQueue());
}
