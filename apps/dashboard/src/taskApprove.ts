import { parseTask, type TaskRecord } from "./tasks";
import { parseWorkflow, type WorkflowRecord } from "./workflows";
import { decideWorkflowApproval, fetchWorkflowApproval, type ApprovalRecord } from "./approvals";

export interface TaskApproveView {
  canApprove: boolean | null;
  approvalRequired: boolean | null;
  approvalStatus: string | null;
  status: string;
  state: string | null;
  title: string;
  projectId: string;
  taskId: string;
  workflowId: string | null;
}

export function taskCanApprove(
  state: string | null,
  approvalStatus: string | null,
  timedOut: boolean,
): boolean {
  return state === "HUMAN_APPROVAL" && approvalStatus !== "approved" && !timedOut;
}

export function toTaskApproveView(
  task: TaskRecord,
  workflow: WorkflowRecord | null,
  approval: ApprovalRecord | null,
): TaskApproveView {
  const state = approval ? approval.state : workflow ? workflow.state : null;
  const approvalStatus = approval ? approval.approvalStatus : workflow ? workflow.approvalStatus : null;
  return {
    canApprove: workflow ? taskCanApprove(state, approvalStatus, workflow.timedOut) : null,
    approvalRequired: approval ? approval.approvalRequired : null,
    approvalStatus,
    status: task.status,
    state,
    title: task.title,
    projectId: task.projectId,
    taskId: task.id,
    workflowId: workflow ? workflow.id : null,
  };
}

export function parseTaskApproveView(
  taskValue: unknown,
  workflowValue: unknown,
  approvalValue: unknown = null,
): TaskApproveView {
  const task = parseTask(taskValue);
  const workflow = workflowValue === null ? null : parseWorkflow(workflowValue);
  const approval = approvalValue === null ? null : parseApprovalRecord(approvalValue);
  return toTaskApproveView(task, workflow, approval);
}

function parseApprovalRecord(value: unknown): ApprovalRecord {
  if (typeof value !== "object" || value === null) {
    throw new Error("Approval response was invalid.");
  }
  const record = value as Record<string, unknown>;
  if (
    typeof record.workflowId !== "string" ||
    typeof record.state !== "string" ||
    typeof record.approvalStatus !== "string" ||
    typeof record.approvalRequired !== "boolean"
  ) {
    throw new Error("Approval response was invalid.");
  }
  return {
    workflowId: record.workflowId,
    state: record.state,
    approvalStatus: record.approvalStatus,
    approvalRequired: record.approvalRequired,
  };
}

export function formatTaskApproveFlag(value: boolean | null): string {
  if (value === null) {
    return "None";
  }
  return value ? "Yes" : "No";
}

export function formatTaskApproveApproval(status: string | null): string {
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

export function formatTaskApproveTaskStatus(status: string): string {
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

export function formatTaskApproveWorkflowState(state: string | null): string {
  return state ?? "No workflow";
}

export async function fetchTaskApproveView(
  task: TaskRecord,
  workflow: WorkflowRecord | null,
): Promise<TaskApproveView> {
  if (!workflow) {
    return toTaskApproveView(task, null, null);
  }
  const approval = await fetchWorkflowApproval(workflow.id);
  return toTaskApproveView(task, workflow, approval);
}

export async function approveTaskWorkflow(workflowId: string): Promise<WorkflowRecord> {
  return decideWorkflowApproval(workflowId, "approve");
}
