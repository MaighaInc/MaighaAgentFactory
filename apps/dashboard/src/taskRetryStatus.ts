import { parseTask, type TaskRecord } from "./tasks";
import { parseWorkflow, type WorkflowRecord } from "./workflows";
import { MAX_WORKFLOW_RETRIES, toWorkflowRetryStatus } from "./workflowRetry";

export interface TaskRetryStatusView {
  retryCount: number | null;
  retryLimit: number | null;
  remainingRetries: number | null;
  retryAllowed: boolean | null;
  humanInterventionRequired: boolean | null;
  timedOut: boolean | null;
  approvalStatus: string | null;
  status: string;
  state: string | null;
  title: string;
  projectId: string;
  taskId: string;
  workflowId: string | null;
}

export function toTaskRetryStatusView(task: TaskRecord, workflow: WorkflowRecord | null): TaskRetryStatusView {
  const retry = workflow ? toWorkflowRetryStatus(workflow) : null;
  return {
    retryCount: retry ? retry.retryCount : null,
    retryLimit: retry ? retry.retryLimit : null,
    remainingRetries: retry ? retry.remainingRetries : null,
    retryAllowed: retry ? retry.retryAllowed : null,
    humanInterventionRequired: retry ? retry.humanInterventionRequired : null,
    timedOut: retry ? retry.timedOut : null,
    approvalStatus: workflow ? workflow.approvalStatus : null,
    status: task.status,
    state: workflow ? workflow.state : null,
    title: task.title,
    projectId: task.projectId,
    taskId: task.id,
    workflowId: workflow ? workflow.id : null,
  };
}

export function parseTaskRetryStatusView(taskValue: unknown, workflowValue: unknown): TaskRetryStatusView {
  const task = parseTask(taskValue);
  const workflow = workflowValue === null ? null : parseWorkflow(workflowValue);
  return toTaskRetryStatusView(task, workflow);
}

export function formatTaskRetryStatusNumber(value: number | null): string {
  return value === null ? "None" : String(value);
}

export function formatTaskRetryStatusFlag(value: boolean | null): string {
  if (value === null) {
    return "None";
  }
  return value ? "Yes" : "No";
}

export function formatTaskRetryStatusApproval(status: string | null): string {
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

export function formatTaskRetryStatusTaskStatus(status: string): string {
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

export function formatTaskRetryStatusWorkflowState(state: string | null): string {
  return state ?? "No workflow";
}

export { MAX_WORKFLOW_RETRIES };
