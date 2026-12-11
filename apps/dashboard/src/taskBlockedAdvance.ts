import { parseTask, type TaskRecord } from "./tasks";
import { parseWorkflow, type WorkflowRecord } from "./workflows";
import {
  formatTaskCanAdvanceNextState,
  formatTaskCanAdvanceStatus,
  formatTaskCanAdvanceTaskStatus,
  formatTaskCanAdvanceWorkflowState,
  toTaskCanAdvanceView,
  type TaskCanAdvanceReason,
} from "./taskCanAdvance";

export type TaskBlockedAdvanceReason = TaskCanAdvanceReason;

export interface TaskBlockedAdvanceView {
  blocked: boolean;
  reason: TaskBlockedAdvanceReason;
  nextState: string | null;
  approvalStatus: string | null;
  status: string;
  state: string | null;
  title: string;
  projectId: string;
  taskId: string;
  workflowId: string | null;
}

export function toTaskBlockedAdvanceView(
  task: TaskRecord,
  workflow: WorkflowRecord | null,
): TaskBlockedAdvanceView {
  const advance = toTaskCanAdvanceView(task, workflow);
  return {
    blocked: !advance.canAdvance,
    reason: advance.reason,
    nextState: advance.nextState,
    approvalStatus: advance.approvalStatus,
    status: advance.status,
    state: advance.state,
    title: advance.title,
    projectId: advance.projectId,
    taskId: advance.taskId,
    workflowId: advance.workflowId,
  };
}

export function parseTaskBlockedAdvanceView(taskValue: unknown, workflowValue: unknown): TaskBlockedAdvanceView {
  const task = parseTask(taskValue);
  const workflow = workflowValue === null ? null : parseWorkflow(workflowValue);
  return toTaskBlockedAdvanceView(task, workflow);
}

export function formatTaskBlockedAdvance(blocked: boolean): string {
  return blocked ? "Yes" : "No";
}

export function formatTaskBlockedAdvanceStateLabel(blocked: boolean): string {
  return blocked ? "Blocked" : "Not blocked";
}

export function formatTaskBlockedAdvanceNextState(state: string | null): string {
  return formatTaskCanAdvanceNextState(state);
}

export function formatTaskBlockedAdvanceReason(blocked: boolean, reason: TaskBlockedAdvanceReason): string {
  if (!blocked) {
    return "Not blocked";
  }
  if (reason === "completed") {
    return "Completed";
  }
  if (reason === "timed_out") {
    return "Stage timed out";
  }
  if (reason === "approval_required") {
    return "Approval required";
  }
  if (reason === "missing") {
    return "No workflow";
  }
  return "Blocked";
}

export function formatTaskBlockedAdvanceStatus(status: string | null): string {
  return formatTaskCanAdvanceStatus(status);
}

export function formatTaskBlockedAdvanceTaskStatus(status: string): string {
  return formatTaskCanAdvanceTaskStatus(status);
}

export function formatTaskBlockedAdvanceWorkflowState(state: string | null): string {
  return formatTaskCanAdvanceWorkflowState(state);
}
