import { apiFetch } from "./auth";
import { parseTask, type TaskRecord } from "./tasks";
import { parseWorkflow, type WorkflowRecord } from "./workflows";
import {
  formatWorkflowTimeoutState,
  parseWorkflowTimeout,
  remainingWorkflowTimeoutMs,
  type WorkflowTimeoutStatus,
} from "./workflowTimeout";

export interface TaskTimeoutStatusView {
  timeoutState: string | null;
  timedOut: boolean | null;
  humanInterventionRequired: boolean | null;
  elapsedMs: number | null;
  timeoutMs: number | null;
  remainingMs: number | null;
  stageStartedAt: string | null;
  approvalStatus: string | null;
  status: string;
  state: string | null;
  title: string;
  projectId: string;
  taskId: string;
  workflowId: string | null;
}

export function toTaskTimeoutStatusView(
  task: TaskRecord,
  workflow: WorkflowRecord | null,
  timeout: WorkflowTimeoutStatus | null,
): TaskTimeoutStatusView {
  return {
    timeoutState: timeout ? formatWorkflowTimeoutState(timeout.timedOut) : null,
    timedOut: timeout ? timeout.timedOut : null,
    humanInterventionRequired: timeout
      ? timeout.humanInterventionRequired
      : workflow
        ? workflow.humanInterventionRequired
        : null,
    elapsedMs: timeout ? timeout.elapsedMs : null,
    timeoutMs: timeout ? timeout.timeoutMs : null,
    remainingMs: timeout ? remainingWorkflowTimeoutMs(timeout) : null,
    stageStartedAt: timeout ? timeout.stageStartedAt : null,
    approvalStatus: workflow ? workflow.approvalStatus : null,
    status: task.status,
    state: timeout ? timeout.state : workflow ? workflow.state : null,
    title: task.title,
    projectId: task.projectId,
    taskId: task.id,
    workflowId: workflow ? workflow.id : null,
  };
}

export function parseTaskTimeoutStatusView(
  taskValue: unknown,
  workflowValue: unknown,
  timeoutValue: unknown,
): TaskTimeoutStatusView {
  const task = parseTask(taskValue);
  const workflow = workflowValue === null ? null : parseWorkflow(workflowValue);
  const timeout = timeoutValue === null ? null : parseWorkflowTimeout(timeoutValue);
  return toTaskTimeoutStatusView(task, workflow, timeout);
}

export function formatTaskTimeoutStatusLabel(value: string | null): string {
  return value ?? "None";
}

export function formatTaskTimeoutStatusFlag(value: boolean | null): string {
  if (value === null) {
    return "None";
  }
  return value ? "Yes" : "No";
}

export function formatTaskTimeoutStatusDuration(value: number | null): string {
  return value === null ? "None" : `${value} ms`;
}

export function formatTaskTimeoutStatusStageStarted(value: string | null): string {
  return value ?? "None";
}

export function formatTaskTimeoutStatusApproval(status: string | null): string {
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

export function formatTaskTimeoutStatusTaskStatus(status: string): string {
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

export function formatTaskTimeoutStatusWorkflowState(state: string | null): string {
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

export async function fetchTaskTimeoutStatusView(
  task: TaskRecord,
  workflow: WorkflowRecord | null,
): Promise<TaskTimeoutStatusView> {
  if (!workflow) {
    return toTaskTimeoutStatusView(task, null, null);
  }
  const response = await apiFetch(`/api/workflows/${encodeURIComponent(workflow.id)}/timeout`);
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Task timeout status failed with status ${response.status}.`));
  }
  return toTaskTimeoutStatusView(task, workflow, parseWorkflowTimeout(await response.json()));
}
