import { parseTask, type TaskRecord } from "./tasks";
import { parseWorkflow, type WorkflowRecord } from "./workflows";
import {
  createAndExecuteTaskWorkflow,
  workflowExecutionEnabled,
  workflowExecutionMessage,
  type WorkflowExecutionResult,
} from "./workflowExecution";

export interface TaskCreateExecuteView {
  canCreateExecute: boolean | null;
  reason: string | null;
  hasWorkflow: boolean | null;
  executionStatus: string | null;
  stepCount: number | null;
  executionError: string | null;
  approvalStatus: string | null;
  status: string;
  state: string | null;
  title: string;
  projectId: string;
  taskId: string;
  workflowId: string | null;
}

export function taskCanCreateExecute(workflow: WorkflowRecord | null): boolean {
  return workflow ? workflowExecutionEnabled(workflow) : true;
}

export function taskCreateExecuteReason(workflow: WorkflowRecord | null): string {
  if (!workflow) {
    return "Ready to create and execute";
  }
  return workflowExecutionMessage(workflow) ?? "Ready to execute";
}

export function toTaskCreateExecuteView(
  task: TaskRecord,
  workflow: WorkflowRecord | null,
  result: WorkflowExecutionResult | null = null,
): TaskCreateExecuteView {
  const current = result ? result.workflow : workflow;
  return {
    canCreateExecute: taskCanCreateExecute(current),
    reason: taskCreateExecuteReason(current),
    hasWorkflow: current ? true : false,
    executionStatus: result ? result.status : null,
    stepCount: result ? result.steps.length : null,
    executionError: result ? result.error : null,
    approvalStatus: current ? current.approvalStatus : null,
    status: task.status,
    state: current ? current.state : null,
    title: task.title,
    projectId: task.projectId,
    taskId: task.id,
    workflowId: current ? current.id : null,
  };
}

export function parseTaskCreateExecuteView(
  taskValue: unknown,
  workflowValue: unknown,
  resultValue: unknown = null,
): TaskCreateExecuteView {
  const task = parseTask(taskValue);
  const workflow = workflowValue === null ? null : parseWorkflow(workflowValue);
  return toTaskCreateExecuteView(task, workflow, resultValue === null ? null : parseExecutionResult(resultValue));
}

function parseExecutionResult(value: unknown): WorkflowExecutionResult {
  if (typeof value !== "object" || value === null) {
    throw new Error("Workflow execution response was invalid.");
  }
  const record = value as Record<string, unknown>;
  if (
    typeof record.status !== "string" ||
    !Array.isArray(record.steps) ||
    !(record.error === null || typeof record.error === "string")
  ) {
    throw new Error("Workflow execution response was invalid.");
  }
  return {
    workflow: parseWorkflow(record.workflow),
    status: record.status as WorkflowExecutionResult["status"],
    steps: record.steps as WorkflowExecutionResult["steps"],
    error: record.error,
  };
}

export function formatTaskCreateExecuteFlag(value: boolean | null): string {
  if (value === null) {
    return "None";
  }
  return value ? "Yes" : "No";
}

export function formatTaskCreateExecuteLabel(value: string | null): string {
  return value ?? "None";
}

export function formatTaskCreateExecuteNumber(value: number | null): string {
  return value === null ? "None" : String(value);
}

export function formatTaskCreateExecuteStatus(status: string | null): string {
  if (status === "waiting_for_approval") {
    return "Waiting for approval";
  }
  if (status === "completed") {
    return "Completed";
  }
  if (status === "failed") {
    return "Failed";
  }
  return "None";
}

export function formatTaskCreateExecuteApproval(status: string | null): string {
  if (status === "pending") {
    return "Pending";
  }
  if (status === "approved") {
    return "Approved";
  }
  if (status === "rejected") {
    return "Rejected";
  }
  if (status === null) {
    return "None";
  }
  return "Not requested";
}

export function formatTaskCreateExecuteTaskStatus(status: string): string {
  if (status === "in_progress") {
    return "In progress";
  }
  if (status === "blocked") {
    return "Blocked";
  }
  if (status === "done") {
    return "Done";
  }
  return "Pending";
}

export function formatTaskCreateExecuteWorkflowState(state: string | null): string {
  return state ?? "No workflow";
}

export async function createAndExecuteSelectedTaskWorkflow(
  projectId: string,
  taskId: string,
): Promise<WorkflowExecutionResult> {
  return createAndExecuteTaskWorkflow(projectId, taskId);
}
