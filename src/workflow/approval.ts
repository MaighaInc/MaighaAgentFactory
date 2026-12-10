import type { WorkflowState } from "./states.js";

export const workflowApprovalStatuses = ["none", "pending", "approved", "rejected"] as const;

export type WorkflowApprovalStatus = (typeof workflowApprovalStatuses)[number];

export function isWorkflowApprovalStatus(value: string): value is WorkflowApprovalStatus {
  return (workflowApprovalStatuses as readonly string[]).includes(value);
}

export function canRecordApproval(state: WorkflowState): boolean {
  return state === "HUMAN_APPROVAL";
}

export function approvalBlocksAdvance(state: WorkflowState, approvalStatus: WorkflowApprovalStatus): boolean {
  return state === "HUMAN_APPROVAL" && approvalStatus !== "approved";
}
