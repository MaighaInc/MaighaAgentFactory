import { apiFetch } from "./auth";
import { createTaskWorkflow, parseWorkflow, type WorkflowRecord } from "./workflows";

export interface WorkflowExecutionStep {
  state: string;
  action: string;
  status: string;
}

export interface WorkflowExecutionResult {
  workflow: WorkflowRecord;
  status: "waiting_for_approval" | "completed" | "failed";
  steps: WorkflowExecutionStep[];
  error: string | null;
}

const executionStatuses = ["waiting_for_approval", "completed", "failed"];
const stepStatuses = ["succeeded", "failed", "waiting"];

function isExecutionStep(value: unknown): value is WorkflowExecutionStep {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    typeof record.state === "string" &&
    record.state !== "" &&
    typeof record.action === "string" &&
    record.action !== "" &&
    typeof record.status === "string" &&
    stepStatuses.includes(record.status)
  );
}

export function parseWorkflowExecution(value: unknown): WorkflowExecutionResult {
  if (typeof value !== "object" || value === null) {
    throw new Error("Workflow execution response was invalid.");
  }

  const record = value as Record<string, unknown>;
  if (
    typeof record.status !== "string" ||
    !executionStatuses.includes(record.status) ||
    !Array.isArray(record.steps) ||
    !record.steps.every(isExecutionStep) ||
    !(record.error === null || typeof record.error === "string")
  ) {
    throw new Error("Workflow execution response was invalid.");
  }

  return {
    workflow: parseWorkflow(record.workflow),
    status: record.status as WorkflowExecutionResult["status"],
    steps: record.steps,
    error: record.error,
  };
}

export function workflowExecutionEnabled(workflow: WorkflowRecord): boolean {
  if (workflow.timedOut || workflow.humanInterventionRequired || workflow.state === "COMPLETED") {
    return false;
  }
  if (workflow.state === "HUMAN_APPROVAL" && workflow.approvalStatus !== "approved") {
    return false;
  }
  return true;
}

export function workflowExecutionMessage(workflow: WorkflowRecord): string | null {
  if (workflow.state === "COMPLETED") {
    return "Workflow execution is already completed.";
  }
  if (workflow.timedOut || workflow.humanInterventionRequired) {
    return "Workflow execution is stopped until the workflow is recovered.";
  }
  if (workflow.state === "HUMAN_APPROVAL" && workflow.approvalStatus !== "approved") {
    return "Workflow execution is waiting for human approval.";
  }
  return null;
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

export async function executeTaskWorkflow(workflowId: string): Promise<WorkflowExecutionResult> {
  const response = await apiFetch(`/api/workflows/${encodeURIComponent(workflowId)}/execute`, {
    method: "POST",
  });
  if (response.ok || response.status === 502) {
    const result = parseWorkflowExecution(await response.json());
    return result;
  }
  throw new Error(await readErrorMessage(response, `Workflow execution failed with status ${response.status}.`));
}

export async function createAndExecuteTaskWorkflow(
  projectId: string,
  taskId: string,
): Promise<WorkflowExecutionResult> {
  const workflow = await createTaskWorkflow(projectId, taskId);
  return executeTaskWorkflow(workflow.id);
}
