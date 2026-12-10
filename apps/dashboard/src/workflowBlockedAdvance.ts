import {
  fetchWorkflowCanAdvanceStatus,
  type WorkflowCanAdvanceReason,
  type WorkflowCanAdvanceStatus,
} from "./workflowCanAdvance";

export type WorkflowBlockedAdvanceReason = WorkflowCanAdvanceReason;

export interface WorkflowBlockedAdvanceStatus {
  workflowId: string;
  projectId: string;
  taskId: string;
  state: string;
  nextState: string | null;
  blocked: boolean;
  reason: WorkflowBlockedAdvanceReason;
  approvalStatus: string;
  approvalRequired: boolean;
  timedOut: boolean;
  humanInterventionRequired: boolean;
}

export function toWorkflowBlockedAdvanceStatus(
  status: WorkflowCanAdvanceStatus,
): WorkflowBlockedAdvanceStatus {
  return {
    workflowId: status.workflowId,
    projectId: status.projectId,
    taskId: status.taskId,
    state: status.state,
    nextState: status.nextState,
    blocked: !status.canAdvance,
    reason: status.reason,
    approvalStatus: status.approvalStatus,
    approvalRequired: status.approvalRequired,
    timedOut: status.timedOut,
    humanInterventionRequired: status.humanInterventionRequired,
  };
}

export function formatWorkflowBlockedAdvanceState(blocked: boolean): string {
  return blocked ? "Blocked" : "Not blocked";
}

export function formatWorkflowBlockedAdvanceFlag(value: boolean): string {
  return value ? "Yes" : "No";
}

export function formatWorkflowBlockedAdvanceNextState(state: string | null): string {
  return state ?? "None";
}

export function formatWorkflowBlockedAdvanceReason(
  blocked: boolean,
  reason: WorkflowBlockedAdvanceReason,
): string {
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
  return "Blocked";
}

export function formatWorkflowBlockedAdvanceStatus(status: string): string {
  if (status === "pending") {
    return "Pending";
  }
  if (status === "approved") {
    return "Approved";
  }
  if (status === "rejected") {
    return "Rejected";
  }
  return "Not requested";
}

export async function fetchWorkflowBlockedAdvanceStatus(
  workflowId: string,
): Promise<WorkflowBlockedAdvanceStatus> {
  return toWorkflowBlockedAdvanceStatus(await fetchWorkflowCanAdvanceStatus(workflowId));
}
