import { apiFetch } from "./auth";
import { parseWorkflow, type WorkflowRecord } from "./workflows";
import { parseWorkflowApprovalStatus } from "./workflowApproval";

export interface WorkflowApprovalRequiredStatus {
  workflowId: string;
  projectId: string;
  taskId: string;
  state: string;
  required: boolean;
  approvalStatus: string;
  approvalRequired: boolean;
  humanInterventionRequired: boolean;
}

export function isWorkflowApprovalRequired(approvalRequired: boolean): boolean {
  return approvalRequired;
}

export function toWorkflowApprovalRequiredStatus(
  workflow: WorkflowRecord,
  approvalStatus: string,
  approvalRequired: boolean,
  state: string,
): WorkflowApprovalRequiredStatus {
  return {
    workflowId: workflow.id,
    projectId: workflow.projectId,
    taskId: workflow.taskId,
    state,
    required: isWorkflowApprovalRequired(approvalRequired),
    approvalStatus,
    approvalRequired,
    humanInterventionRequired: workflow.humanInterventionRequired,
  };
}

export function parseWorkflowApprovalRequiredStatus(
  workflowValue: unknown,
  approvalValue: unknown,
): WorkflowApprovalRequiredStatus {
  const workflow = parseWorkflow(workflowValue);
  const approval = parseWorkflowApprovalStatus(approvalValue);
  return toWorkflowApprovalRequiredStatus(
    workflow,
    approval.approvalStatus,
    approval.approvalRequired,
    approval.state,
  );
}

export function formatWorkflowApprovalRequiredState(required: boolean): string {
  return required ? "Required" : "Not required";
}

export function formatWorkflowApprovalRequiredFlag(value: boolean): string {
  return value ? "Yes" : "No";
}

export function formatWorkflowApprovalRequiredStatus(status: string): string {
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

export async function fetchWorkflowApprovalRequiredStatus(
  workflowId: string,
): Promise<WorkflowApprovalRequiredStatus> {
  const encoded = encodeURIComponent(workflowId);
  const workflowResponse = await apiFetch(`/api/workflows/${encoded}`);
  if (!workflowResponse.ok) {
    throw new Error(
      await readErrorMessage(
        workflowResponse,
        `Workflow approval requirement failed with status ${workflowResponse.status}.`,
      ),
    );
  }
  const approvalResponse = await apiFetch(`/api/workflows/${encoded}/approval`);
  if (!approvalResponse.ok) {
    throw new Error(
      await readErrorMessage(
        approvalResponse,
        `Workflow approval requirement failed with status ${approvalResponse.status}.`,
      ),
    );
  }
  return parseWorkflowApprovalRequiredStatus(await workflowResponse.json(), await approvalResponse.json());
}
