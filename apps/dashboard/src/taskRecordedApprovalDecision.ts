import { parseTask, type TaskRecord } from "./tasks";
import { parseWorkflow, type WorkflowRecord } from "./workflows";

export interface TaskRecordedApprovalDecisionView {
  recorded: boolean;
  approvalStatus: string | null;
  status: string;
  state: string | null;
  title: string;
  projectId: string;
  taskId: string;
  workflowId: string | null;
}

export function hasRecordedTaskApprovalDecision(approvalStatus: string | null): boolean {
  return approvalStatus === "pending" || approvalStatus === "approved" || approvalStatus === "rejected";
}

export function toTaskRecordedApprovalDecisionView(
  task: TaskRecord,
  workflow: WorkflowRecord | null,
): TaskRecordedApprovalDecisionView {
  const approvalStatus = workflow ? workflow.approvalStatus : null;
  return {
    recorded: hasRecordedTaskApprovalDecision(approvalStatus),
    approvalStatus,
    status: task.status,
    state: workflow ? workflow.state : null,
    title: task.title,
    projectId: task.projectId,
    taskId: task.id,
    workflowId: workflow ? workflow.id : null,
  };
}

export function parseTaskRecordedApprovalDecisionView(
  taskValue: unknown,
  workflowValue: unknown,
): TaskRecordedApprovalDecisionView {
  const task = parseTask(taskValue);
  const workflow = workflowValue === null ? null : parseWorkflow(workflowValue);
  return toTaskRecordedApprovalDecisionView(task, workflow);
}

export function formatTaskRecordedApprovalDecision(recorded: boolean): string {
  return recorded ? "Yes" : "No";
}

export function formatTaskRecordedApprovalDecisionStateLabel(recorded: boolean): string {
  return recorded ? "Decision recorded" : "No decision";
}

export function formatTaskRecordedApprovalDecisionStatus(status: string | null): string {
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

export function formatTaskRecordedApprovalDecisionTaskStatus(status: string): string {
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

export function formatTaskRecordedApprovalDecisionWorkflowState(state: string | null): string {
  return state ?? "No workflow";
}
