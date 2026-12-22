import { apiFetch } from "./auth";
import { parseWorkflow, type WorkflowRecord } from "./workflows";
import { parseWorkflowApprovalStatus } from "./workflowApproval";

export interface WorkflowNoApprovalDecisionStatus {
  workflowId: string;
  projectId: string;
  taskId: string;
  state: string;
  noDecision: boolean;
  approvalStatus: string;
  approvalRequired: boolean;
  humanInterventionRequired: boolean;
}

export function hasNoWorkflowApprovalDecision(approvalStatus: string): boolean {
  return approvalStatus === "none";
}

export function toWorkflowNoApprovalDecisionStatus(
  workflow: WorkflowRecord,
  approvalStatus: string,
  approvalRequired: boolean,
  state: string,
): WorkflowNoApprovalDecisionStatus {
  return {
    workflowId: workflow.id,
    projectId: workflow.projectId,
    taskId: workflow.taskId,
    state,
    noDecision: hasNoWorkflowApprovalDecision(approvalStatus),
    approvalStatus,
    approvalRequired,
    humanInterventionRequired: workflow.humanInterventionRequired,
  };
}

export function parseWorkflowNoApprovalDecisionStatus(
  workflowValue: unknown,
  approvalValue: unknown,
): WorkflowNoApprovalDecisionStatus {
  const workflow = parseWorkflow(workflowValue);
  const approval = parseWorkflowApprovalStatus(approvalValue);
  return toWorkflowNoApprovalDecisionStatus(
    workflow,
    approval.approvalStatus,
    approval.approvalRequired,
    approval.state,
  );
}

export function formatWorkflowNoApprovalDecisionState(noDecision: boolean): string {
  return noDecision ? "No decision" : "Decision recorded";
}

export function formatWorkflowNoApprovalDecisionFlag(value: boolean): string {
  return value ? "Yes" : "No";
}

export function formatWorkflowNoApprovalDecisionStatus(status: string): string {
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

export async function fetchWorkflowNoApprovalDecisionStatus(
  workflowId: string,
): Promise<WorkflowNoApprovalDecisionStatus> {
  const encoded = encodeURIComponent(workflowId);
  const workflowResponse = await apiFetch(`/api/workflows/${encoded}`);
  if (!workflowResponse.ok) {
    throw new Error(
      await readErrorMessage(
        workflowResponse,
        `Workflow approval decision status failed with status ${workflowResponse.status}.`,
      ),
    );
  }
  const approvalResponse = await apiFetch(`/api/workflows/${encoded}/approval`);
  if (!approvalResponse.ok) {
    throw new Error(
      await readErrorMessage(
        approvalResponse,
        `Workflow approval decision status failed with status ${approvalResponse.status}.`,
      ),
    );
  }
  return parseWorkflowNoApprovalDecisionStatus(await workflowResponse.json(), await approvalResponse.json());
}
