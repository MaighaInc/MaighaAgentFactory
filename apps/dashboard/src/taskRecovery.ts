import { parseTask, type TaskRecord } from "./tasks";
import { parseWorkflow, type WorkflowRecord } from "./workflows";
import {
  fetchWorkflowRecoveryPlan,
  formatWorkflowRecoveryAction,
  formatWorkflowRecoveryReason,
  parseWorkflowRecoveryPlan,
  recoverWorkflow,
  type WorkflowRecoveryPlan,
  type WorkflowRecoveryResult,
} from "./workflowRecovery";

export interface TaskRecoveryView {
  recoverable: boolean | null;
  action: string | null;
  reason: string | null;
  retryCount: number | null;
  humanInterventionRequired: boolean | null;
  timedOut: boolean | null;
  recovered: boolean | null;
  recoveryAction: string | null;
  recoveryReason: string | null;
  restoredState: string | null;
  approvalStatus: string | null;
  status: string;
  state: string | null;
  title: string;
  projectId: string;
  taskId: string;
  workflowId: string | null;
}

export function toTaskRecoveryView(
  task: TaskRecord,
  workflow: WorkflowRecord | null,
  plan: WorkflowRecoveryPlan | null,
  result: WorkflowRecoveryResult | null = null,
): TaskRecoveryView {
  return {
    recoverable: plan ? plan.recoverable : null,
    action: plan ? formatWorkflowRecoveryAction(plan.action) : null,
    reason: plan ? formatWorkflowRecoveryReason(plan.reason) : null,
    retryCount: plan ? plan.retryCount : null,
    humanInterventionRequired: plan ? plan.humanInterventionRequired : null,
    timedOut: plan ? plan.timedOut : null,
    recovered: result ? result.recovered : null,
    recoveryAction: result ? formatWorkflowRecoveryAction(result.action) : null,
    recoveryReason: result ? formatWorkflowRecoveryReason(result.reason) : null,
    restoredState: result ? result.state : null,
    approvalStatus: workflow ? workflow.approvalStatus : null,
    status: task.status,
    state: plan ? plan.state : workflow ? workflow.state : null,
    title: task.title,
    projectId: task.projectId,
    taskId: task.id,
    workflowId: workflow ? workflow.id : null,
  };
}

export function parseTaskRecoveryView(
  taskValue: unknown,
  workflowValue: unknown,
  planValue: unknown,
  resultValue: unknown = null,
): TaskRecoveryView {
  const task = parseTask(taskValue);
  const workflow = workflowValue === null ? null : parseWorkflow(workflowValue);
  const plan = planValue === null ? null : parseWorkflowRecoveryPlan(planValue);
  return toTaskRecoveryView(task, workflow, plan, resultValue === null ? null : parseRecoveryResult(resultValue));
}

function parseRecoveryResult(value: unknown): WorkflowRecoveryResult {
  if (typeof value !== "object" || value === null) {
    throw new Error("Workflow recovery response was invalid.");
  }
  return value as WorkflowRecoveryResult;
}

export function formatTaskRecoveryLabel(value: string | null): string {
  return value ?? "None";
}

export function formatTaskRecoveryFlag(value: boolean | null): string {
  if (value === null) {
    return "None";
  }
  return value ? "Yes" : "No";
}

export function formatTaskRecoveryNumber(value: number | null): string {
  return value === null ? "None" : String(value);
}

export function formatTaskRecoveryApproval(status: string | null): string {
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

export function formatTaskRecoveryTaskStatus(status: string): string {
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

export function formatTaskRecoveryWorkflowState(state: string | null): string {
  return state ?? "No workflow";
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

export async function fetchTaskRecoveryView(
  task: TaskRecord,
  workflow: WorkflowRecord | null,
  result: WorkflowRecoveryResult | null = null,
): Promise<TaskRecoveryView> {
  if (!workflow) {
    return toTaskRecoveryView(task, null, null, null);
  }
  const plan = await fetchWorkflowRecoveryPlan(workflow.id);
  return toTaskRecoveryView(task, workflow, plan, result);
}

export async function recoverTaskWorkflow(workflowId: string): Promise<WorkflowRecoveryResult> {
  return recoverWorkflow(workflowId);
}

export { readErrorMessage };
