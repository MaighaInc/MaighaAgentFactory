import { parseTask, type TaskRecord } from "./tasks";
import { parseWorkflow, type WorkflowRecord } from "./workflows";
import {
  WORKFLOW_RETRY_COUNT_LIMIT,
  formatWorkflowRetryCount,
  formatWorkflowRetryCountState,
  retryCountState,
  type WorkflowRetryCountState,
} from "./workflowRetryCount";

export interface TaskRetryCountView {
  retryCount: number | null;
  retryLimit: number | null;
  countState: WorkflowRetryCountState | null;
  approvalStatus: string | null;
  status: string;
  state: string | null;
  title: string;
  projectId: string;
  taskId: string;
  workflowId: string | null;
}

export function toTaskRetryCountView(task: TaskRecord, workflow: WorkflowRecord | null): TaskRetryCountView {
  return {
    retryCount: workflow ? workflow.retryCount : null,
    retryLimit: workflow ? WORKFLOW_RETRY_COUNT_LIMIT : null,
    countState: workflow ? retryCountState(workflow.retryCount) : null,
    approvalStatus: workflow ? workflow.approvalStatus : null,
    status: task.status,
    state: workflow ? workflow.state : null,
    title: task.title,
    projectId: task.projectId,
    taskId: task.id,
    workflowId: workflow ? workflow.id : null,
  };
}

export function parseTaskRetryCountView(taskValue: unknown, workflowValue: unknown): TaskRetryCountView {
  const task = parseTask(taskValue);
  const workflow = workflowValue === null ? null : parseWorkflow(workflowValue);
  return toTaskRetryCountView(task, workflow);
}

export function formatTaskRetryCount(value: number | null): string {
  return value === null ? "None" : String(value);
}

export function formatTaskRetryLimit(value: number | null): string {
  return value === null ? "None" : String(value);
}

export function formatTaskRetryUsed(retryCount: number | null, retryLimit: number | null): string {
  if (retryCount === null || retryLimit === null) {
    return "None";
  }
  return formatWorkflowRetryCount(retryCount, retryLimit);
}

export function formatTaskRetryCountState(state: WorkflowRetryCountState | null): string {
  return state === null ? "None" : formatWorkflowRetryCountState(state);
}

export function formatTaskRetryCountStatus(status: string | null): string {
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

export function formatTaskRetryCountTaskStatus(status: string): string {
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

export function formatTaskRetryCountWorkflowState(state: string | null): string {
  return state ?? "No workflow";
}
