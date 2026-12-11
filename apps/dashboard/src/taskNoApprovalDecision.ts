import { parseTask, type TaskRecord } from "./tasks";
import { parseWorkflow, type WorkflowRecord } from "./workflows";

export interface TaskNoApprovalDecisionView {
  noDecision: boolean;
  approvalStatus: string | null;
  status: string;
  state: string | null;
  title: string;
  projectId: string;
  taskId: string;
  workflowId: string | null;
}

export function hasNoTaskApprovalDecision(approvalStatus: string | null): boolean {
  return approvalStatus === "none" || approvalStatus === null;
}

export function toTaskNoApprovalDecisionView(
  task: TaskRecord,
  workflow: WorkflowRecord | null,
): TaskNoApprovalDecisionView {
  const approvalStatus = workflow ? workflow.approvalStatus : null;
  return {
    noDecision: hasNoTaskApprovalDecision(approvalStatus),
    approvalStatus,
    status: task.status,
    state: workflow ? workflow.state : null,
    title: task.title,
    projectId: task.projectId,
    taskId: task.id,
    workflowId: workflow ? workflow.id : null,
  };
}

export function parseTaskNoApprovalDecisionView(
  taskValue: unknown,
  workflowValue: unknown,
): TaskNoApprovalDecisionView {
  const task = parseTask(taskValue);
  const workflow = workflowValue === null ? null : parseWorkflow(workflowValue);
  return toTaskNoApprovalDecisionView(task, workflow);
}

export function formatTaskNoApprovalDecision(noDecision: boolean): string {
  return noDecision ? "Yes" : "No";
}

export function formatTaskNoApprovalDecisionStateLabel(noDecision: boolean): string {
  return noDecision ? "No decision" : "Decision recorded";
}

export function formatTaskNoApprovalDecisionStatus(status: string | null): string {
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

export function formatTaskNoApprovalDecisionTaskStatus(status: string): string {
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

export function formatTaskNoApprovalDecisionWorkflowState(state: string | null): string {
  return state ?? "No workflow";
}
