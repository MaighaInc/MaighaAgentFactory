import { parseTask, type TaskRecord } from "./tasks";
import { parseWorkflow, type WorkflowRecord } from "./workflows";

export interface TaskWaitingApprovalView {
  waiting: boolean;
  approvalStatus: string | null;
  status: string;
  state: string | null;
  title: string;
  projectId: string;
  taskId: string;
  workflowId: string | null;
}

export function isTaskWaitingForApproval(state: string | null, approvalStatus: string | null): boolean {
  return state === "HUMAN_APPROVAL" && approvalStatus === "pending";
}

export function toTaskWaitingApprovalView(
  task: TaskRecord,
  workflow: WorkflowRecord | null,
): TaskWaitingApprovalView {
  const state = workflow ? workflow.state : null;
  const approvalStatus = workflow ? workflow.approvalStatus : null;
  return {
    waiting: isTaskWaitingForApproval(state, approvalStatus),
    approvalStatus,
    status: task.status,
    state,
    title: task.title,
    projectId: task.projectId,
    taskId: task.id,
    workflowId: workflow ? workflow.id : null,
  };
}

export function parseTaskWaitingApprovalView(taskValue: unknown, workflowValue: unknown): TaskWaitingApprovalView {
  const task = parseTask(taskValue);
  const workflow = workflowValue === null ? null : parseWorkflow(workflowValue);
  return toTaskWaitingApprovalView(task, workflow);
}

export function formatTaskWaitingApproval(waiting: boolean): string {
  return waiting ? "Yes" : "No";
}

export function formatTaskWaitingApprovalStatus(status: string | null): string {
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

export function formatTaskWaitingApprovalTaskStatus(status: string): string {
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

export function formatTaskWaitingApprovalState(state: string | null): string {
  return state ?? "No workflow";
}
