import { parseTask, type TaskRecord } from "./tasks";
import { parseWorkflow, type WorkflowRecord } from "./workflows";
import { decideWorkflowApproval, fetchWorkflowApproval, type ApprovalRecord } from "./approvals";

export interface TaskRejectView {
  canReject: boolean | null;
  approvalRequired: boolean | null;
  approvalStatus: string | null;
  status: string;
  state: string | null;
  title: string;
  projectId: string;
  taskId: string;
  workflowId: string | null;
}

export function taskCanReject(
  state: string | null,
  approvalStatus: string | null,
  timedOut: boolean,
): boolean {
  return state === "HUMAN_APPROVAL" && approvalStatus !== "rejected" && !timedOut;
}

export function toTaskRejectView(
  task: TaskRecord,
  workflow: WorkflowRecord | null,
  approval: ApprovalRecord | null,
): TaskRejectView {
  const state = approval ? approval.state : workflow ? workflow.state : null;
  const approvalStatus = approval ? approval.approvalStatus : workflow ? workflow.approvalStatus : null;
  return {
    canReject: workflow ? taskCanReject(state, approvalStatus, workflow.timedOut) : null,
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

export function parseTaskRejectView(
  taskValue: unknown,
  workflowValue: unknown,
  approvalValue: unknown = null,
): TaskRejectView {
  const task = parseTask(taskValue);
  const workflow = workflowValue === null ? null : parseWorkflow(workflowValue);
  const approval = approvalValue === null ? null : parseApprovalRecord(approvalValue);
  return toTaskRejectView(task, workflow, approval);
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

export function formatTaskRejectFlag(value: boolean | null): string {
  if (value === null) {
    return "None";
  }
  return value ? "Yes" : "No";
}

export function formatTaskRejectApproval(status: string | null): string {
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

export function formatTaskRejectTaskStatus(status: string): string {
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

export function formatTaskRejectWorkflowState(state: string | null): string {
  return state ?? "No workflow";
}

export async function fetchTaskRejectView(
  task: TaskRecord,
  workflow: WorkflowRecord | null,
): Promise<TaskRejectView> {
  if (!workflow) {
    return toTaskRejectView(task, null, null);
  }
  const approval = await fetchWorkflowApproval(workflow.id);
  return toTaskRejectView(task, workflow, approval);
}

export async function rejectTaskWorkflow(workflowId: string): Promise<WorkflowRecord> {
  return decideWorkflowApproval(workflowId, "reject");
}
