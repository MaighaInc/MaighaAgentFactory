import { apiFetch } from "./auth";
import { parseWorkflow, type WorkflowRecord } from "./workflows";
import { parseWorkflowApprovalStatus } from "./workflowApproval";

export interface WorkflowRecordedApprovalDecisionStatus {
  workflowId: string;
  projectId: string;
  taskId: string;
  state: string;
  recorded: boolean;
  approvalStatus: string;
  approvalRequired: boolean;
  humanInterventionRequired: boolean;
}

export function hasRecordedWorkflowApprovalDecision(approvalStatus: string): boolean {
  return approvalStatus === "pending" || approvalStatus === "approved" || approvalStatus === "rejected";
}

export function toWorkflowRecordedApprovalDecisionStatus(
  workflow: WorkflowRecord,
  approvalStatus: string,
  approvalRequired: boolean,
  state: string,
): WorkflowRecordedApprovalDecisionStatus {
  return {
    workflowId: workflow.id,
    projectId: workflow.projectId,
    taskId: workflow.taskId,
    state,
    recorded: hasRecordedWorkflowApprovalDecision(approvalStatus),
    approvalStatus,
    approvalRequired,
    humanInterventionRequired: workflow.humanInterventionRequired,
  };
}

export function parseWorkflowRecordedApprovalDecisionStatus(
  workflowValue: unknown,
  approvalValue: unknown,
): WorkflowRecordedApprovalDecisionStatus {
  const workflow = parseWorkflow(workflowValue);
  const approval = parseWorkflowApprovalStatus(approvalValue);
  return toWorkflowRecordedApprovalDecisionStatus(
    workflow,
    approval.approvalStatus,
    approval.approvalRequired,
    approval.state,
  );
}

export function formatWorkflowRecordedApprovalDecisionState(recorded: boolean): string {
  return recorded ? "Decision recorded" : "No decision";
}

export function formatWorkflowRecordedApprovalDecisionFlag(value: boolean): string {
  return value ? "Yes" : "No";
}

export function formatWorkflowRecordedApprovalDecisionStatus(status: string): string {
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

export async function fetchWorkflowRecordedApprovalDecisionStatus(
  workflowId: string,
): Promise<WorkflowRecordedApprovalDecisionStatus> {
  const encoded = encodeURIComponent(workflowId);
  const workflowResponse = await apiFetch(`/api/workflows/${encoded}`);
  if (!workflowResponse.ok) {
    throw new Error(
      await readErrorMessage(
        workflowResponse,
        `Workflow recorded approval decision failed with status ${workflowResponse.status}.`,
      ),
    );
  }
  const approvalResponse = await apiFetch(`/api/workflows/${encoded}/approval`);
  if (!approvalResponse.ok) {
    throw new Error(
      await readErrorMessage(
        approvalResponse,
        `Workflow recorded approval decision failed with status ${approvalResponse.status}.`,
      ),
    );
  }
  return parseWorkflowRecordedApprovalDecisionStatus(
    await workflowResponse.json(),
    await approvalResponse.json(),
  );
}
