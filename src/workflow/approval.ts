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

export const maxApprovalReasonLength = 500;

export type ApprovalReasonResult =
  | { ok: true; reason: string }
  | { ok: false; message: string };

export function parseApprovalReason(body: unknown): ApprovalReasonResult {
  if (body === undefined || body === null) {
    return { ok: true, reason: "" };
  }
  if (typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, message: "Approval input must be an object." };
  }
  const raw = (body as { reason?: unknown }).reason;
  if (raw === undefined || raw === null) {
    return { ok: true, reason: "" };
  }
  if (typeof raw !== "string") {
    return { ok: false, message: "Approval reason must be text." };
  }
  const reason = raw.trim();
  if (reason.length > maxApprovalReasonLength) {
    return { ok: false, message: `Approval reason must be ${maxApprovalReasonLength} characters or fewer.` };
  }
  return { ok: true, reason };
}
