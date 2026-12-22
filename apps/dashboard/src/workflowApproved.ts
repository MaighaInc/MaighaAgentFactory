import { apiFetch } from "./auth";
import { parseWorkflow, type WorkflowRecord } from "./workflows";
import { parseWorkflowApprovalStatus } from "./workflowApproval";

export interface WorkflowApprovedStatus {
  workflowId: string;
  projectId: string;
  taskId: string;
  state: string;
  approved: boolean;
  approvalStatus: string;
  approvalRequired: boolean;
  humanInterventionRequired: boolean;
}

export function isWorkflowApproved(approvalStatus: string): boolean {
  return approvalStatus === "approved";
}

export function toWorkflowApprovedStatus(
  workflow: WorkflowRecord,
  approvalStatus: string,
  approvalRequired: boolean,
  state: string,
): WorkflowApprovedStatus {
  return {
    workflowId: workflow.id,
    projectId: workflow.projectId,
    taskId: workflow.taskId,
    state,
    approved: isWorkflowApproved(approvalStatus),
    approvalStatus,
    approvalRequired,
    humanInterventionRequired: workflow.humanInterventionRequired,
  };
}

export function parseWorkflowApprovedStatus(
  workflowValue: unknown,
  approvalValue: unknown,
): WorkflowApprovedStatus {
  const workflow = parseWorkflow(workflowValue);
  const approval = parseWorkflowApprovalStatus(approvalValue);
  return toWorkflowApprovedStatus(
    workflow,
    approval.approvalStatus,
    approval.approvalRequired,
    approval.state,
  );
}

export function formatWorkflowApprovedState(approved: boolean): string {
  return approved ? "Approved" : "Not approved";
}

export function formatWorkflowApprovedFlag(value: boolean): string {
  return value ? "Yes" : "No";
}

export function formatWorkflowApprovedStatus(status: string): string {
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

async function readErrorMessage(response: Response, fallback: string): Promise<string> {
  try {
    const body = (await response.json()) as { message?: unknown; error?: unknown };
    if (typeof body.message === "string" && body.message !== "") {
      return body.message;
    }
    if (typeof body.error === "string" && body.error !== "") {
      return body.error;
    }
  } catch {
    return fallback;
  }
  return fallback;
}

export async function fetchWorkflowApprovedStatus(workflowId: string): Promise<WorkflowApprovedStatus> {
  const encoded = encodeURIComponent(workflowId);
  const workflowResponse = await apiFetch(`/api/workflows/${encoded}`);
  if (!workflowResponse.ok) {
    throw new Error(
      await readErrorMessage(
        workflowResponse,
        `Workflow approved status failed with status ${workflowResponse.status}.`,
      ),
    );
  }
  const approvalResponse = await apiFetch(`/api/workflows/${encoded}/approval`);
  if (!approvalResponse.ok) {
    throw new Error(
      await readErrorMessage(
        approvalResponse,
        `Workflow approved status failed with status ${approvalResponse.status}.`,
      ),
    );
  }
  return parseWorkflowApprovedStatus(await workflowResponse.json(), await approvalResponse.json());
}
