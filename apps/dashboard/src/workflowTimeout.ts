import { apiFetch } from "./auth";
export interface WorkflowTimeoutStatus {
  workflowId: string;
  state: string;
  stageStartedAt: string;
  timedOut: boolean;
  humanInterventionRequired: boolean;
  elapsedMs: number;
  timeoutMs: number;
}

function isDuration(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

export function parseWorkflowTimeout(value: unknown): WorkflowTimeoutStatus {
  if (typeof value !== "object" || value === null) {
    throw new Error("Workflow timeout response was invalid.");
  }
  const record = value as Record<string, unknown>;
  if (
    typeof record.workflowId !== "string" ||
    record.workflowId === "" ||
    typeof record.state !== "string" ||
    record.state === "" ||
    typeof record.stageStartedAt !== "string" ||
    record.stageStartedAt === "" ||
    typeof record.timedOut !== "boolean" ||
    typeof record.humanInterventionRequired !== "boolean" ||
    !isDuration(record.elapsedMs) ||
    !isDuration(record.timeoutMs)
  ) {
    throw new Error("Workflow timeout response was invalid.");
  }
  return {
    workflowId: record.workflowId,
    state: record.state,
    stageStartedAt: record.stageStartedAt,
    timedOut: record.timedOut,
    humanInterventionRequired: record.humanInterventionRequired,
    elapsedMs: record.elapsedMs,
    timeoutMs: record.timeoutMs,
  };
}

export function formatWorkflowTimeoutFlag(value: boolean): string {
  return value ? "Yes" : "No";
}

export function formatWorkflowTimeoutState(timedOut: boolean): string {
  return timedOut ? "Timed out" : "Within timeout";
}

export function remainingWorkflowTimeoutMs(status: WorkflowTimeoutStatus): number {
  return Math.max(0, status.timeoutMs - status.elapsedMs);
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

export async function fetchWorkflowTimeout(workflowId: string): Promise<WorkflowTimeoutStatus> {
  const response = await apiFetch(`/api/workflows/${encodeURIComponent(workflowId)}/timeout`);
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Workflow timeout failed with status ${response.status}.`));
  }
  return parseWorkflowTimeout(await response.json());
}
