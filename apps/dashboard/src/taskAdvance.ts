import { parseTask, type TaskRecord } from "./tasks";
import { parseWorkflow, type WorkflowRecord } from "./workflows";
import { advanceWorkflow } from "./workflowAdvance";
import {
  formatTaskCanAdvanceReason,
  nextTaskWorkflowState,
  taskCanAdvanceReason,
  type TaskCanAdvanceReason,
} from "./taskCanAdvance";

export interface TaskAdvanceView {
  canAdvance: boolean | null;
  reason: TaskCanAdvanceReason | null;
  nextState: string | null;
  approvalStatus: string | null;
  status: string;
  state: string | null;
  title: string;
  projectId: string;
  taskId: string;
  workflowId: string | null;
}

export function toTaskAdvanceView(task: TaskRecord, workflow: WorkflowRecord | null): TaskAdvanceView {
  const state = workflow ? workflow.state : null;
  const approvalStatus = workflow ? workflow.approvalStatus : null;
  const reason = taskCanAdvanceReason(state, approvalStatus, workflow ? workflow.timedOut : false);
  return {
    canAdvance: workflow ? reason === "ready" : null,
    reason: workflow ? reason : null,
    nextState: workflow ? nextTaskWorkflowState(state) : null,
    approvalStatus,
    status: task.status,
    state,
    title: task.title,
    projectId: task.projectId,
    taskId: task.id,
    workflowId: workflow ? workflow.id : null,
  };
}

export function parseTaskAdvanceView(taskValue: unknown, workflowValue: unknown): TaskAdvanceView {
  const task = parseTask(taskValue);
  const workflow = workflowValue === null ? null : parseWorkflow(workflowValue);
  return toTaskAdvanceView(task, workflow);
}

export function formatTaskAdvanceFlag(value: boolean | null): string {
  if (value === null) {
    return "None";
  }
  return value ? "Yes" : "No";
}

export function formatTaskAdvanceReason(reason: TaskCanAdvanceReason | null): string {
  return reason === null ? "None" : formatTaskCanAdvanceReason(reason);
}

export function formatTaskAdvanceNextState(state: string | null): string {
  return state ?? "None";
}

export function formatTaskAdvanceApproval(status: string | null): string {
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

export function formatTaskAdvanceTaskStatus(status: string): string {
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

export function formatTaskAdvanceWorkflowState(state: string | null): string {
  return state ?? "No workflow";
}

export async function advanceTaskWorkflow(workflowId: string): Promise<WorkflowRecord> {
  return advanceWorkflow(workflowId);
}
