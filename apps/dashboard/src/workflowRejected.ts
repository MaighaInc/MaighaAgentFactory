import { apiFetch } from "./auth";
import { parseWorkflow, type WorkflowRecord } from "./workflows";
import { parseWorkflowApprovalStatus } from "./workflowApproval";

export interface WorkflowRejectedStatus {
  workflowId: string;
  projectId: string;
  taskId: string;
  state: string;
  rejected: boolean;
  approvalStatus: string;
  approvalRequired: boolean;
  humanInterventionRequired: boolean;
}

export function isWorkflowRejected(approvalStatus: string): boolean {
  return approvalStatus === "rejected";
}

export function toWorkflowRejectedStatus(
  workflow: WorkflowRecord,
  approvalStatus: string,
  approvalRequired: boolean,
  state: string,
): WorkflowRejectedStatus {
  return {
    workflowId: workflow.id,
    projectId: workflow.projectId,
    taskId: workflow.taskId,
    state,
    rejected: isWorkflowRejected(approvalStatus),
    approvalStatus,
    approvalRequired,
    humanInterventionRequired: workflow.humanInterventionRequired,
  };
}

export function parseWorkflowRejectedStatus(
  workflowValue: unknown,
  approvalValue: unknown,
): WorkflowRejectedStatus {
  const workflow = parseWorkflow(workflowValue);
  const approval = parseWorkflowApprovalStatus(approvalValue);
  return toWorkflowRejectedStatus(
    workflow,
    approval.approvalStatus,
    approval.approvalRequired,
    approval.state,
  );
}

export function formatWorkflowRejectedState(rejected: boolean): string {
  return rejected ? "Rejected" : "Not rejected";
}

export function formatWorkflowRejectedFlag(value: boolean): string {
  return value ? "Yes" : "No";
}

export function formatWorkflowRejectedStatus(status: string): string {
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

export async function fetchWorkflowRejectedStatus(workflowId: string): Promise<WorkflowRejectedStatus> {
  const encoded = encodeURIComponent(workflowId);
  const workflowResponse = await apiFetch(`/api/workflows/${encoded}`);
  if (!workflowResponse.ok) {
    throw new Error(
      await readErrorMessage(
        workflowResponse,
        `Workflow rejected status failed with status ${workflowResponse.status}.`,
      ),
    );
  }
  const approvalResponse = await apiFetch(`/api/workflows/${encoded}/approval`);
  if (!approvalResponse.ok) {
    throw new Error(
      await readErrorMessage(
        approvalResponse,
        `Workflow rejected status failed with status ${approvalResponse.status}.`,
      ),
    );
  }
  return parseWorkflowRejectedStatus(await workflowResponse.json(), await approvalResponse.json());
}
