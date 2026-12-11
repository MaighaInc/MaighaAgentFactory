import { parseTask, type TaskRecord } from "./tasks";
import { parseWorkflow, type WorkflowRecord } from "./workflows";

export interface TaskApprovedView {
  approved: boolean;
  approvalStatus: string | null;
  status: string;
  state: string | null;
  title: string;
  projectId: string;
  taskId: string;
  workflowId: string | null;
}

export function isTaskApproved(approvalStatus: string | null): boolean {
  return approvalStatus === "approved";
}

export function toTaskApprovedView(task: TaskRecord, workflow: WorkflowRecord | null): TaskApprovedView {
  const approvalStatus = workflow ? workflow.approvalStatus : null;
  return {
    approved: isTaskApproved(approvalStatus),
    approvalStatus,
    status: task.status,
    state: workflow ? workflow.state : null,
    title: task.title,
    projectId: task.projectId,
    taskId: task.id,
    workflowId: workflow ? workflow.id : null,
  };
}

export function parseTaskApprovedView(taskValue: unknown, workflowValue: unknown): TaskApprovedView {
  const task = parseTask(taskValue);
  const workflow = workflowValue === null ? null : parseWorkflow(workflowValue);
  return toTaskApprovedView(task, workflow);
}

export function formatTaskApproved(approved: boolean): string {
  return approved ? "Yes" : "No";
}

export function formatTaskApprovedStatus(status: string | null): string {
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

export function formatTaskApprovedTaskStatus(status: string): string {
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

export function formatTaskApprovedState(state: string | null): string {
  return state ?? "No workflow";
}
