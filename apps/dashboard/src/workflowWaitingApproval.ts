import { apiFetch } from "./auth";
import { parseWorkflow, type WorkflowRecord } from "./workflows";
import { parseWorkflowApprovalStatus } from "./workflowApproval";

export interface WorkflowWaitingApprovalStatus {
  workflowId: string;
  projectId: string;
  taskId: string;
  state: string;
  waiting: boolean;
  approvalStatus: string;
  approvalRequired: boolean;
  humanInterventionRequired: boolean;
}

export function isWaitingForHumanApproval(state: string, approvalStatus: string): boolean {
  return state === "HUMAN_APPROVAL" && approvalStatus === "pending";
}

export function toWorkflowWaitingApprovalStatus(
  workflow: WorkflowRecord,
  approvalStatus: string,
  approvalRequired: boolean,
  state: string,
): WorkflowWaitingApprovalStatus {
  return {
    workflowId: workflow.id,
    projectId: workflow.projectId,
    taskId: workflow.taskId,
    state,
    waiting: isWaitingForHumanApproval(state, approvalStatus),
    approvalStatus,
    approvalRequired,
    humanInterventionRequired: workflow.humanInterventionRequired,
  };
}

export function parseWorkflowWaitingApprovalStatus(
  workflowValue: unknown,
  approvalValue: unknown,
): WorkflowWaitingApprovalStatus {
  const workflow = parseWorkflow(workflowValue);
  const approval = parseWorkflowApprovalStatus(approvalValue);
  return toWorkflowWaitingApprovalStatus(
    workflow,
    approval.approvalStatus,
    approval.approvalRequired,
    approval.state,
  );
}

export function formatWorkflowWaitingApprovalState(waiting: boolean): string {
  return waiting ? "Waiting" : "Not waiting";
}

export function formatWorkflowWaitingApprovalFlag(value: boolean): string {
  return value ? "Yes" : "No";
}

export function formatWorkflowWaitingApprovalStatus(status: string): string {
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

export async function fetchWorkflowWaitingApprovalStatus(
  workflowId: string,
): Promise<WorkflowWaitingApprovalStatus> {
  const encoded = encodeURIComponent(workflowId);
  const workflowResponse = await apiFetch(`/api/workflows/${encoded}`);
  if (!workflowResponse.ok) {
    throw new Error(
      await readErrorMessage(
        workflowResponse,
        `Workflow waiting approval status failed with status ${workflowResponse.status}.`,
      ),
    );
  }
  const approvalResponse = await apiFetch(`/api/workflows/${encoded}/approval`);
  if (!approvalResponse.ok) {
    throw new Error(
      await readErrorMessage(
        approvalResponse,
        `Workflow waiting approval status failed with status ${approvalResponse.status}.`,
      ),
    );
  }
  return parseWorkflowWaitingApprovalStatus(await workflowResponse.json(), await approvalResponse.json());
}
