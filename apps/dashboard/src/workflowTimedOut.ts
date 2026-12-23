import { apiFetch } from "./auth";
import { workflowStates, type WorkflowState } from "./workflows";

export interface WorkflowTimedOutStatus {
  workflowId: string;
  state: WorkflowState;
  stageStartedAt: string;
  timedOut: boolean;
  humanInterventionRequired: boolean;
  elapsedMs: number;
  timeoutMs: number;
}

function isDuration(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

export function parseWorkflowTimedOutStatus(value: unknown): WorkflowTimedOutStatus {
  if (typeof value !== "object" || value === null) {
    throw new Error("Workflow timed out response was invalid.");
  }
  const record = value as Record<string, unknown>;
  if (
    typeof record.workflowId !== "string" ||
    record.workflowId === "" ||
    typeof record.state !== "string" ||
    !(workflowStates as readonly string[]).includes(record.state) ||
    typeof record.stageStartedAt !== "string" ||
    record.stageStartedAt === "" ||
    typeof record.timedOut !== "boolean" ||
    typeof record.humanInterventionRequired !== "boolean" ||
    !isDuration(record.elapsedMs) ||
    !isDuration(record.timeoutMs)
  ) {
    throw new Error("Workflow timed out response was invalid.");
  }
  return {
    workflowId: record.workflowId,
    state: record.state as WorkflowState,
    stageStartedAt: record.stageStartedAt,
    timedOut: record.timedOut,
    humanInterventionRequired: record.humanInterventionRequired,
    elapsedMs: record.elapsedMs,
    timeoutMs: record.timeoutMs,
  };
}

export function formatWorkflowTimedOutFlag(value: boolean): string {
  return value ? "Yes" : "No";
}

export function formatWorkflowTimedOutState(timedOut: boolean): string {
  return timedOut ? "Timed out" : "Not timed out";
}

export function formatWorkflowTimedOutDuration(value: number): string {
  return `${value} ms`;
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

export async function fetchWorkflowTimedOutStatus(workflowId: string): Promise<WorkflowTimedOutStatus> {
  const response = await apiFetch(`/api/workflows/${encodeURIComponent(workflowId)}/timeout`);
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Workflow timed out status failed with status ${response.status}.`));
  }
  return parseWorkflowTimedOutStatus(await response.json());
}
