import { apiFetch } from "./auth";
import { parseTask, type TaskRecord } from "./tasks";
import { parseWorkflow, type WorkflowRecord } from "./workflows";
import { parseWorkflowTimedOutStatus, type WorkflowTimedOutStatus } from "./workflowTimedOut";

export interface TaskTimedOutView {
  timedOut: boolean;
  humanInterventionRequired: boolean;
  elapsedMs: number | null;
  timeoutMs: number | null;
  stageStartedAt: string | null;
  approvalStatus: string | null;
  status: string;
  state: string | null;
  title: string;
  projectId: string;
  taskId: string;
  workflowId: string | null;
}

export function toTaskTimedOutView(
  task: TaskRecord,
  workflow: WorkflowRecord | null,
  timeout: WorkflowTimedOutStatus | null,
): TaskTimedOutView {
  return {
    timedOut: timeout ? timeout.timedOut : workflow ? workflow.timedOut : false,
    humanInterventionRequired: timeout
      ? timeout.humanInterventionRequired
      : workflow
        ? workflow.humanInterventionRequired
        : false,
    elapsedMs: timeout ? timeout.elapsedMs : null,
    timeoutMs: timeout ? timeout.timeoutMs : null,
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

export function parseTaskTimedOutView(
  taskValue: unknown,
  workflowValue: unknown,
  timeoutValue: unknown,
): TaskTimedOutView {
  const task = parseTask(taskValue);
  const workflow = workflowValue === null ? null : parseWorkflow(workflowValue);
  const timeout = timeoutValue === null ? null : parseWorkflowTimedOutStatus(timeoutValue);
  return toTaskTimedOutView(task, workflow, timeout);
}

export function formatTaskTimedOut(timedOut: boolean): string {
  return timedOut ? "Yes" : "No";
}

export function formatTaskTimedOutStateLabel(timedOut: boolean): string {
  return timedOut ? "Timed out" : "Not timed out";
}

export function formatTaskTimedOutFlag(value: boolean): string {
  return value ? "Yes" : "No";
}

export function formatTaskTimedOutDuration(value: number | null): string {
  return value === null ? "None" : `${value} ms`;
}

export function formatTaskTimedOutStageStarted(value: string | null): string {
  return value ?? "None";
}

export function formatTaskTimedOutStatus(status: string | null): string {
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

export function formatTaskTimedOutTaskStatus(status: string): string {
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

export function formatTaskTimedOutWorkflowState(state: string | null): string {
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

export async function fetchTaskTimedOutView(task: TaskRecord, workflow: WorkflowRecord | null): Promise<TaskTimedOutView> {
  if (!workflow) {
    return toTaskTimedOutView(task, null, null);
  }
  const response = await apiFetch(`/api/workflows/${encodeURIComponent(workflow.id)}/timeout`);
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Task timed out status failed with status ${response.status}.`));
  }
  return toTaskTimedOutView(task, workflow, parseWorkflowTimedOutStatus(await response.json()));
}
