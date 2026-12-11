import { parseTask, type TaskRecord } from "./tasks";
import { parseWorkflow, type WorkflowRecord } from "./workflows";

export interface TaskApprovalRequiredView {
  required: boolean;
  approvalStatus: string | null;
  status: string;
  state: string | null;
  title: string;
  projectId: string;
  taskId: string;
  workflowId: string | null;
}

export function isTaskApprovalRequired(state: string | null, approvalStatus: string | null): boolean {
  return state === "HUMAN_APPROVAL" && approvalStatus !== "approved";
}

export function toTaskApprovalRequiredView(
  task: TaskRecord,
  workflow: WorkflowRecord | null,
): TaskApprovalRequiredView {
  const state = workflow ? workflow.state : null;
  const approvalStatus = workflow ? workflow.approvalStatus : null;
  return {
    required: isTaskApprovalRequired(state, approvalStatus),
    approvalStatus,
    status: task.status,
    state,
    title: task.title,
    projectId: task.projectId,
    taskId: task.id,
    workflowId: workflow ? workflow.id : null,
  };
}

export function parseTaskApprovalRequiredView(
  taskValue: unknown,
  workflowValue: unknown,
): TaskApprovalRequiredView {
  const task = parseTask(taskValue);
  const workflow = workflowValue === null ? null : parseWorkflow(workflowValue);
  return toTaskApprovalRequiredView(task, workflow);
}

export function formatTaskApprovalRequired(required: boolean): string {
  return required ? "Yes" : "No";
}

export function formatTaskApprovalRequiredStatus(status: string | null): string {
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

export function formatTaskApprovalRequiredTaskStatus(status: string): string {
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

export function formatTaskApprovalRequiredState(state: string | null): string {
  return state ?? "No workflow";
}
