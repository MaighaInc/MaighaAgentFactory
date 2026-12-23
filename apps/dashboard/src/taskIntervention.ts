import { apiFetch } from "./auth";
import { parseTask, type TaskRecord } from "./tasks";
import { parseWorkflow, type WorkflowRecord } from "./workflows";
import {
  formatWorkflowInterventionReason,
  interventionReason,
  type WorkflowInterventionReason,
} from "./workflowIntervention";
import { parseWorkflowTimedOutStatus } from "./workflowTimedOut";

export interface TaskInterventionView {
  humanInterventionRequired: boolean;
  reason: WorkflowInterventionReason;
  retryCount: number | null;
  timedOut: boolean;
  approvalStatus: string | null;
  status: string;
  state: string | null;
  title: string;
  projectId: string;
  taskId: string;
  workflowId: string | null;
}

export function toTaskInterventionView(task: TaskRecord, workflow: WorkflowRecord | null): TaskInterventionView {
  return {
    humanInterventionRequired: workflow ? workflow.humanInterventionRequired : false,
    reason: workflow ? interventionReason(workflow) : "none",
    retryCount: workflow ? workflow.retryCount : null,
    timedOut: workflow ? workflow.timedOut : false,
    approvalStatus: workflow ? workflow.approvalStatus : null,
    status: task.status,
    state: workflow ? workflow.state : null,
    title: task.title,
    projectId: task.projectId,
    taskId: task.id,
    workflowId: workflow ? workflow.id : null,
  };
}

export function parseTaskInterventionView(taskValue: unknown, workflowValue: unknown): TaskInterventionView {
  const task = parseTask(taskValue);
  const workflow = workflowValue === null ? null : parseWorkflow(workflowValue);
  return toTaskInterventionView(task, workflow);
}

export function formatTaskIntervention(required: boolean): string {
  return required ? "Yes" : "No";
}

export function formatTaskInterventionStateLabel(required: boolean): string {
  return required ? "Required" : "Not required";
}

export function formatTaskInterventionReason(reason: WorkflowInterventionReason): string {
  return formatWorkflowInterventionReason(reason);
}

export function formatTaskInterventionFlag(value: boolean): string {
  return value ? "Yes" : "No";
}

export function formatTaskInterventionRetryCount(value: number | null): string {
  return value === null ? "None" : String(value);
}

export function formatTaskInterventionStatus(status: string | null): string {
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

export function formatTaskInterventionTaskStatus(status: string): string {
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

export function formatTaskInterventionWorkflowState(state: string | null): string {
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

export async function fetchTaskInterventionView(
  task: TaskRecord,
  workflow: WorkflowRecord | null,
): Promise<TaskInterventionView> {
  if (!workflow) {
    return toTaskInterventionView(task, null);
  }
  const timeoutResponse = await apiFetch(`/api/workflows/${encodeURIComponent(workflow.id)}/timeout`);
  if (!timeoutResponse.ok) {
    throw new Error(
      await readErrorMessage(timeoutResponse, `Task intervention status failed with status ${timeoutResponse.status}.`),
    );
  }
  parseWorkflowTimedOutStatus(await timeoutResponse.json());
  const response = await apiFetch(`/api/workflows/${encodeURIComponent(workflow.id)}`);
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Task intervention status failed with status ${response.status}.`));
  }
  return toTaskInterventionView(task, parseWorkflow(await response.json()));
}
