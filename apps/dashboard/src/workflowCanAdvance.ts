import { apiFetch } from "./auth";
import { parseWorkflow, type WorkflowRecord } from "./workflows";
import { parseWorkflowApprovalStatus } from "./workflowApproval";
import { parseWorkflowDependencies } from "./workflowDependencies";
import { parseWorkflowTimedOutStatus } from "./workflowTimedOut";

export type WorkflowCanAdvanceReason = "ready" | "completed" | "timed_out" | "approval_required";

export interface WorkflowCanAdvanceStatus {
  workflowId: string;
  projectId: string;
  taskId: string;
  state: string;
  nextState: string | null;
  canAdvance: boolean;
  reason: WorkflowCanAdvanceReason;
  approvalStatus: string;
  approvalRequired: boolean;
  timedOut: boolean;
  humanInterventionRequired: boolean;
}

export function approvalBlocksWorkflowAdvance(state: string, approvalStatus: string): boolean {
  return state === "HUMAN_APPROVAL" && approvalStatus !== "approved";
}

export function workflowCanAdvanceReason(
  state: string,
  nextState: string | null,
  approvalStatus: string,
  timedOut: boolean,
): WorkflowCanAdvanceReason {
  if (nextState === null || state === "COMPLETED") {
    return "completed";
  }
  if (timedOut) {
    return "timed_out";
  }
  if (approvalBlocksWorkflowAdvance(state, approvalStatus)) {
    return "approval_required";
  }
  return "ready";
}

export function canWorkflowAdvance(
  state: string,
  nextState: string | null,
  approvalStatus: string,
  timedOut: boolean,
): boolean {
  return workflowCanAdvanceReason(state, nextState, approvalStatus, timedOut) === "ready";
}

export function toWorkflowCanAdvanceStatus(
  workflow: WorkflowRecord,
  approvalStatus: string,
  approvalRequired: boolean,
  state: string,
  nextState: string | null,
  timedOut: boolean,
  humanInterventionRequired: boolean,
): WorkflowCanAdvanceStatus {
  const reason = workflowCanAdvanceReason(state, nextState, approvalStatus, timedOut);
  return {
    workflowId: workflow.id,
    projectId: workflow.projectId,
    taskId: workflow.taskId,
    state,
    nextState,
    canAdvance: reason === "ready",
    reason,
    approvalStatus,
    approvalRequired,
    timedOut,
    humanInterventionRequired,
  };
}

export function parseWorkflowCanAdvanceStatus(
  workflowValue: unknown,
  approvalValue: unknown,
  dependencyValue: unknown,
  timeoutValue: unknown,
): WorkflowCanAdvanceStatus {
  const workflow = parseWorkflow(workflowValue);
  const approval = parseWorkflowApprovalStatus(approvalValue);
  const dependencies = parseWorkflowDependencies(dependencyValue);
  const timeout = parseWorkflowTimedOutStatus(timeoutValue);
  return toWorkflowCanAdvanceStatus(
    workflow,
    approval.approvalStatus,
    approval.approvalRequired,
    approval.state,
    dependencies.nextState,
    timeout.timedOut,
    timeout.humanInterventionRequired,
  );
}

export function formatWorkflowCanAdvanceState(canAdvance: boolean): string {
  return canAdvance ? "Can advance" : "Cannot advance";
}

export function formatWorkflowCanAdvanceFlag(value: boolean): string {
  return value ? "Yes" : "No";
}

export function formatWorkflowCanAdvanceNextState(state: string | null): string {
  return state ?? "None";
}

export function formatWorkflowCanAdvanceReason(reason: WorkflowCanAdvanceReason): string {
  if (reason === "completed") {
    return "Completed";
  }
  if (reason === "timed_out") {
    return "Stage timed out";
  }
  if (reason === "approval_required") {
    return "Approval required";
  }
  return "Ready to advance";
}

export function formatWorkflowCanAdvanceStatus(status: string): string {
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

async function readJson(path: string, fallback: string): Promise<unknown> {
  const response = await apiFetch(path);
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, fallback));
  }
  return response.json();
}

export async function fetchWorkflowCanAdvanceStatus(workflowId: string): Promise<WorkflowCanAdvanceStatus> {
  const encoded = encodeURIComponent(workflowId);
  const workflow = await readJson(
    `/api/workflows/${encoded}`,
    "Workflow advance readiness could not be loaded.",
  );
  const approval = await readJson(
    `/api/workflows/${encoded}/approval`,
    "Workflow advance readiness could not be loaded.",
  );
  const dependencies = await readJson(
    `/api/workflows/${encoded}/dependencies`,
    "Workflow advance readiness could not be loaded.",
  );
  const timeout = await readJson(
    `/api/workflows/${encoded}/timeout`,
    "Workflow advance readiness could not be loaded.",
  );
  return parseWorkflowCanAdvanceStatus(workflow, approval, dependencies, timeout);
}
