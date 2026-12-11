import { parseTask, type TaskRecord } from "./tasks";
import { parseWorkflow, type WorkflowRecord } from "./workflows";
import {
  fetchWorkflowQueue,
  parseWorkflowQueueItem,
  queueWorkflow,
  type WorkflowQueueRecord,
} from "./workflowQueue";

export interface TaskQueueView {
  canQueue: boolean | null;
  reason: string | null;
  queued: boolean | null;
  queueStatus: string | null;
  resultStatus: string | null;
  queueError: string | null;
  queueItemId: string | null;
  approvalStatus: string | null;
  status: string;
  state: string | null;
  title: string;
  projectId: string;
  taskId: string;
  workflowId: string | null;
}

export function latestTaskQueueItem(
  workflowId: string,
  items: WorkflowQueueRecord[],
): WorkflowQueueRecord | null {
  const matches = items.filter((item) => item.workflowId === workflowId);
  return matches.length === 0 ? null : matches[matches.length - 1] ?? null;
}

export function taskQueueIsActive(item: WorkflowQueueRecord | null): boolean {
  return item?.status === "queued" || item?.status === "running";
}

export function toTaskQueueView(
  task: TaskRecord,
  workflow: WorkflowRecord | null,
  items: WorkflowQueueRecord[] = [],
): TaskQueueView {
  const latest = workflow ? latestTaskQueueItem(workflow.id, items) : null;
  const active = taskQueueIsActive(latest);
  return {
    canQueue: workflow ? !active : null,
    reason: workflow ? (active ? "Already queued or running" : "Ready to queue") : null,
    queued: workflow ? active : null,
    queueStatus: latest ? latest.status : null,
    resultStatus: latest ? latest.resultStatus : null,
    queueError: latest ? latest.error : null,
    queueItemId: latest ? latest.id : null,
    approvalStatus: workflow ? workflow.approvalStatus : null,
    status: task.status,
    state: workflow ? workflow.state : null,
    title: task.title,
    projectId: task.projectId,
    taskId: task.id,
    workflowId: workflow ? workflow.id : null,
  };
}

export function parseTaskQueueView(
  taskValue: unknown,
  workflowValue: unknown,
  itemsValue: unknown = [],
): TaskQueueView {
  const task = parseTask(taskValue);
  const workflow = workflowValue === null ? null : parseWorkflow(workflowValue);
  if (!Array.isArray(itemsValue)) {
    throw new Error("Workflow queue response was invalid.");
  }
  return toTaskQueueView(task, workflow, itemsValue.map((item) => parseWorkflowQueueItem(item)));
}

export function formatTaskQueueFlag(value: boolean | null): string {
  if (value === null) {
    return "None";
  }
  return value ? "Yes" : "No";
}

export function formatTaskQueueLabel(value: string | null): string {
  return value ?? "None";
}

export function formatTaskQueueStatus(status: string | null): string {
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

export function formatTaskQueueResult(status: string | null): string {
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

export function formatTaskQueueApproval(status: string | null): string {
  if (status === "pending") {
    return "Pending";
  }
  if (status === "approved") {
    return "Approved";
  }
  if (status === "rejected") {
    return "Rejected";
  }
  if (status === null) {
    return "None";
  }
  return "Not requested";
}

export function formatTaskQueueTaskStatus(status: string): string {
  if (status === "in_progress") {
    return "In progress";
  }
  if (status === "blocked") {
    return "Blocked";
  }
  if (status === "done") {
    return "Done";
  }
  return "Pending";
}

export function formatTaskQueueWorkflowState(state: string | null): string {
  return state ?? "No workflow";
}

export async function fetchTaskQueueView(
  task: TaskRecord,
  workflow: WorkflowRecord | null,
): Promise<TaskQueueView> {
  if (!workflow) {
    return toTaskQueueView(task, null, []);
  }
  return toTaskQueueView(task, workflow, await fetchWorkflowQueue());
}

export async function queueSelectedTaskWorkflow(workflowId: string): Promise<WorkflowQueueRecord[]> {
  return queueWorkflow(workflowId);
}
