import { parseTask, type TaskRecord } from "./tasks";
import { parseWorkflow, type WorkflowRecord } from "./workflows";
import {
  executeTaskWorkflow,
  workflowExecutionEnabled,
  workflowExecutionMessage,
  type WorkflowExecutionResult,
} from "./workflowExecution";

export interface TaskExecuteView {
  canExecute: boolean | null;
  reason: string | null;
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

export function toTaskExecuteView(
  task: TaskRecord,
  workflow: WorkflowRecord | null,
  result: WorkflowExecutionResult | null = null,
): TaskExecuteView {
  return {
    canExecute: workflow ? workflowExecutionEnabled(workflow) : null,
    reason: workflow ? workflowExecutionMessage(workflow) ?? "Ready to execute" : null,
    executionStatus: result ? result.status : null,
    stepCount: result ? result.steps.length : null,
    executionError: result ? result.error : null,
    approvalStatus: workflow ? workflow.approvalStatus : null,
    status: task.status,
    state: workflow ? workflow.state : null,
    title: task.title,
    projectId: task.projectId,
    taskId: task.id,
    workflowId: workflow ? workflow.id : null,
  };
}

export function parseTaskExecuteView(
  taskValue: unknown,
  workflowValue: unknown,
  resultValue: unknown = null,
): TaskExecuteView {
  const task = parseTask(taskValue);
  const workflow = workflowValue === null ? null : parseWorkflow(workflowValue);
  return toTaskExecuteView(task, workflow, resultValue === null ? null : parseExecutionResult(resultValue));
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

export function formatTaskExecuteFlag(value: boolean | null): string {
  if (value === null) {
    return "None";
  }
  return value ? "Yes" : "No";
}

export function formatTaskExecuteLabel(value: string | null): string {
  return value ?? "None";
}

export function formatTaskExecuteNumber(value: number | null): string {
  return value === null ? "None" : String(value);
}

export function formatTaskExecuteStatus(status: string | null): string {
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

export function formatTaskExecuteApproval(status: string | null): string {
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

export function formatTaskExecuteTaskStatus(status: string): string {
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

export function formatTaskExecuteWorkflowState(state: string | null): string {
  return state ?? "No workflow";
}

export async function executeSelectedTaskWorkflow(workflowId: string): Promise<WorkflowExecutionResult> {
  return executeTaskWorkflow(workflowId);
}
