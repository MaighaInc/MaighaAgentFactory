import { apiFetch } from "./auth";
import { fetchTaskWorkflow, parseWorkflow, type WorkflowRecord } from "./workflows";

export interface ApprovalRecord {
  workflowId: string;
  state: string;
  approvalStatus: string;
  approvalRequired: boolean;
}

export interface TaskApproval {
  workflow: WorkflowRecord;
  approval: ApprovalRecord;
}

const approvalStates = [
  "TASK_CREATED",
  "ARCHITECTURE",
  "DEVELOPMENT",
  "TESTING",
  "DOCKER_BUILD",
  "CONTAINER_TEST",
  "HUMAN_APPROVAL",
  "DEPLOYMENT",
  "COMPLETED",
];

const approvalStatuses = ["none", "pending", "approved", "rejected"];

export function parseApproval(value: unknown): ApprovalRecord {
  if (typeof value !== "object" || value === null) {
    throw new Error("Approval response was invalid.");
  }

  const record = value as Record<string, unknown>;
  if (
    typeof record.workflowId !== "string" ||
    record.workflowId === "" ||
    typeof record.state !== "string" ||
    !approvalStates.includes(record.state) ||
    typeof record.approvalStatus !== "string" ||
    !approvalStatuses.includes(record.approvalStatus) ||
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

export function approvalControlsEnabled(approval: ApprovalRecord): boolean {
  return approval.state === "HUMAN_APPROVAL" && approval.approvalStatus !== "approved";
}

export function deploymentContinueEnabled(approval: ApprovalRecord): boolean {
  return approval.state === "HUMAN_APPROVAL" && approval.approvalStatus === "approved";
}

async function readErrorMessage(response: Response, fallback: string): Promise<string> {
  try {
    const body = (await response.json()) as { message?: unknown };
    if (typeof body.message === "string" && body.message !== "") {
      return body.message;
    }
  } catch {
    return fallback;
  }
  return fallback;
}

export async function fetchWorkflowApproval(workflowId: string): Promise<ApprovalRecord> {
  const response = await apiFetch(`/api/workflows/${encodeURIComponent(workflowId)}/approval`);
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Approval read failed with status ${response.status}.`));
  }
  return parseApproval(await response.json());
}

export async function fetchTaskApproval(projectId: string, taskId: string): Promise<TaskApproval | null> {
  const workflow = await fetchTaskWorkflow(projectId, taskId);
  if (!workflow) {
    return null;
  }
  return {
    workflow,
    approval: await fetchWorkflowApproval(workflow.id),
  };
}

export async function decideWorkflowApproval(
  workflowId: string,
  decision: "approve" | "reject",
): Promise<WorkflowRecord> {
  const response = await apiFetch(`/api/workflows/${encodeURIComponent(workflowId)}/${decision}`, {
    method: "POST",
  });
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Approval decision failed with status ${response.status}.`));
  }
  return parseWorkflow(await response.json());
}

export async function continueApprovedDeployment(workflowId: string): Promise<WorkflowRecord> {
  const response = await apiFetch(`/api/workflows/${encodeURIComponent(workflowId)}/execute`, {
    method: "POST",
  });
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Deployment continue failed with status ${response.status}.`));
  }
  const body = (await response.json()) as { workflow?: unknown };
  return parseWorkflow(body.workflow);
}
