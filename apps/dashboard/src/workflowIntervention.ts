import { apiFetch } from "./auth";
import { parseWorkflow, type WorkflowRecord, type WorkflowState } from "./workflows";

export type WorkflowInterventionReason =
  | "none"
  | "timed_out"
  | "retry_limit"
  | "approval_rejected"
  | "human_intervention";

export interface WorkflowInterventionStatus {
  workflowId: string;
  projectId: string;
  taskId: string;
  state: WorkflowState;
  humanInterventionRequired: boolean;
  reason: WorkflowInterventionReason;
  retryCount: number;
  timedOut: boolean;
  approvalStatus: string;
  updatedAt: string;
}

export function interventionReason(workflow: WorkflowRecord): WorkflowInterventionReason {
  if (!workflow.humanInterventionRequired) {
    return "none";
  }
  if (workflow.timedOut) {
    return "timed_out";
  }
  if (workflow.approvalStatus === "rejected") {
    return "approval_rejected";
  }
  if (workflow.retryCount >= 3) {
    return "retry_limit";
  }
  return "human_intervention";
}

export function toWorkflowInterventionStatus(workflow: WorkflowRecord): WorkflowInterventionStatus {
  return {
    workflowId: workflow.id,
    projectId: workflow.projectId,
    taskId: workflow.taskId,
    state: workflow.state,
    humanInterventionRequired: workflow.humanInterventionRequired,
    reason: interventionReason(workflow),
    retryCount: workflow.retryCount,
    timedOut: workflow.timedOut,
    approvalStatus: workflow.approvalStatus,
    updatedAt: workflow.updatedAt,
  };
}

export function parseWorkflowInterventionStatus(value: unknown): WorkflowInterventionStatus {
  return toWorkflowInterventionStatus(parseWorkflow(value));
}

export function formatWorkflowInterventionFlag(value: boolean): string {
  return value ? "Yes" : "No";
}

export function formatWorkflowInterventionReason(reason: WorkflowInterventionReason): string {
  if (reason === "timed_out") {
    return "Stage timed out";
  }
  if (reason === "retry_limit") {
    return "Retry limit reached";
  }
  if (reason === "approval_rejected") {
    return "Approval rejected";
  }
  if (reason === "human_intervention") {
    return "Human intervention required";
  }
  return "None";
}

export function formatWorkflowInterventionState(required: boolean): string {
  return required ? "Required" : "Not required";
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

export async function fetchWorkflowInterventionStatus(workflowId: string): Promise<WorkflowInterventionStatus> {
  const response = await apiFetch(`/api/workflows/${encodeURIComponent(workflowId)}`);
  if (!response.ok) {
    throw new Error(
      await readErrorMessage(response, `Workflow intervention status failed with status ${response.status}.`),
    );
  }
  return parseWorkflowInterventionStatus(await response.json());
}
