import { apiFetch } from "./auth";
import { workflowStates, type WorkflowState } from "./workflows";

export interface WorkflowStageStatus {
  workflowId: string;
  projectId: string;
  taskId: string;
  state: WorkflowState;
  stageStartedAt: string;
  createdAt: string;
  updatedAt: string;
}

export function parseWorkflowStageStatus(value: unknown): WorkflowStageStatus {
  if (typeof value !== "object" || value === null) {
    throw new Error("Workflow stage response was invalid.");
  }
  const record = value as Record<string, unknown>;
  if (
    typeof record.id !== "string" ||
    record.id === "" ||
    typeof record.projectId !== "string" ||
    typeof record.taskId !== "string" ||
    typeof record.state !== "string" ||
    !(workflowStates as readonly string[]).includes(record.state) ||
    typeof record.stageStartedAt !== "string" ||
    record.stageStartedAt === "" ||
    typeof record.createdAt !== "string" ||
    typeof record.updatedAt !== "string"
  ) {
    throw new Error("Workflow stage response was invalid.");
  }
  return {
    workflowId: record.id,
    projectId: record.projectId,
    taskId: record.taskId,
    state: record.state as WorkflowState,
    stageStartedAt: record.stageStartedAt,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

export function elapsedSinceStageStart(stageStartedAt: string, now = Date.now()): number {
  const started = Date.parse(stageStartedAt);
  if (Number.isNaN(started)) {
    throw new Error("Workflow stage response was invalid.");
  }
  return Math.max(0, now - started);
}

export function formatStageElapsed(elapsedMs: number): string {
  return `${elapsedMs} ms`;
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

export async function fetchWorkflowStageStatus(workflowId: string): Promise<WorkflowStageStatus> {
  const response = await apiFetch(`/api/workflows/${encodeURIComponent(workflowId)}`);
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Workflow stage status failed with status ${response.status}.`));
  }
  return parseWorkflowStageStatus(await response.json());
}
