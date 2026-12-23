import { apiFetch } from "./auth";
import { parseTask, type TaskRecord } from "./tasks";
import { parseWorkflow, type WorkflowRecord } from "./workflows";
import { elapsedSinceStageStart, formatStageElapsed } from "./workflowStage";

export interface TaskStageStartWorkflow extends WorkflowRecord {
  stageStartedAt: string;
}

export interface TaskStageStartView {
  stageStartedAt: string | null;
  elapsedMs: number | null;
  createdAt: string | null;
  updatedAt: string | null;
  approvalStatus: string | null;
  status: string;
  state: string | null;
  title: string;
  projectId: string;
  taskId: string;
  workflowId: string | null;
}

export function parseTaskStageStartWorkflow(value: unknown): TaskStageStartWorkflow {
  const workflow = parseWorkflow(value);
  const record = value as Record<string, unknown>;
  if (typeof record.stageStartedAt !== "string" || record.stageStartedAt === "") {
    throw new Error("Workflow response was invalid.");
  }
  return { ...workflow, stageStartedAt: record.stageStartedAt };
}

export function toTaskStageStartView(
  task: TaskRecord,
  workflow: TaskStageStartWorkflow | null,
  now = Date.now(),
): TaskStageStartView {
  return {
    stageStartedAt: workflow ? workflow.stageStartedAt : null,
    elapsedMs: workflow ? elapsedSinceStageStart(workflow.stageStartedAt, now) : null,
    createdAt: workflow ? workflow.createdAt : null,
    updatedAt: workflow ? workflow.updatedAt : null,
    approvalStatus: workflow ? workflow.approvalStatus : null,
    status: task.status,
    state: workflow ? workflow.state : null,
    title: task.title,
    projectId: task.projectId,
    taskId: task.id,
    workflowId: workflow ? workflow.id : null,
  };
}

export function parseTaskStageStartView(taskValue: unknown, workflowValue: unknown, now = Date.now()): TaskStageStartView {
  const task = parseTask(taskValue);
  const workflow = workflowValue === null ? null : parseTaskStageStartWorkflow(workflowValue);
  return toTaskStageStartView(task, workflow, now);
}

export function formatTaskStageStarted(value: string | null): string {
  return value ?? "None";
}

export function formatTaskStageElapsed(value: number | null): string {
  return value === null ? "None" : formatStageElapsed(value);
}

export function formatTaskStageTime(value: string | null): string {
  return value ?? "None";
}

export function formatTaskStageStartStatus(status: string | null): string {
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

export function formatTaskStageStartTaskStatus(status: string): string {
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

export function formatTaskStageStartWorkflowState(state: string | null): string {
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

export async function fetchTaskStageStartWorkflow(
  projectId: string,
  taskId: string,
): Promise<TaskStageStartWorkflow | null> {
  const response = await apiFetch(
    `/api/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}/workflow`,
  );
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Task stage start failed with status ${response.status}.`));
  }
  return parseTaskStageStartWorkflow(await response.json());
}
