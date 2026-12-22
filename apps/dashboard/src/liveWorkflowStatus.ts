import { apiFetch } from "./auth";
import { parseWorkflow, type WorkflowRecord } from "./workflows";

export const LIVE_WORKFLOW_POLL_MS = 1000;

export interface LiveConcurrencyStatus {
  maxConcurrent: number;
  running: number;
  available: number;
  workflowIds: string[];
}

export interface LiveWorkflowStatus {
  concurrency: LiveConcurrencyStatus;
  runningWorkflows: WorkflowRecord[];
}

export function parseLiveConcurrency(value: unknown): LiveConcurrencyStatus {
  if (typeof value !== "object" || value === null) {
    throw new Error("Workflow concurrency response was invalid.");
  }

  const record = value as Record<string, unknown>;
  if (
    typeof record.maxConcurrent !== "number" ||
    typeof record.running !== "number" ||
    typeof record.available !== "number" ||
    !Array.isArray(record.workflowIds) ||
    !record.workflowIds.every((item) => typeof item === "string" && item !== "")
  ) {
    throw new Error("Workflow concurrency response was invalid.");
  }

  return {
    maxConcurrent: record.maxConcurrent,
    running: record.running,
    available: record.available,
    workflowIds: record.workflowIds,
  };
}

export function parseRunningWorkflowIds(value: unknown): string[] {
  if (typeof value !== "object" || value === null) {
    throw new Error("Running workflow response was invalid.");
  }

  const workflowIds = (value as { workflowIds?: unknown }).workflowIds;
  if (!Array.isArray(workflowIds) || !workflowIds.every((item) => typeof item === "string" && item !== "")) {
    throw new Error("Running workflow response was invalid.");
  }

  return workflowIds;
}

export function workflowIsRunning(workflowId: string, runningIds: string[]): boolean {
  return runningIds.includes(workflowId);
}

export function formatLiveExecutionState(running: boolean): string {
  return running ? "Running" : "Idle";
}

export function liveWorkflowSummary(status: LiveWorkflowStatus): string {
  if (status.runningWorkflows.length === 0) {
    return "No workflows are running.";
  }
  return `${status.runningWorkflows.length} workflow${status.runningWorkflows.length === 1 ? " is" : "s are"} running.`;
}

async function readErrorMessage(response: Response, fallback: string): Promise<string> {
  try {
    const body = (await response.json()) as { message?: unknown };
    if (typeof body.message === "string" && body.message !== "") {
      return body.message;
    }
  } catch {
    return fallback;
  }
  return fallback;
}

export async function fetchWorkflowById(workflowId: string): Promise<WorkflowRecord | null> {
  const response = await apiFetch(`/api/workflows/${encodeURIComponent(workflowId)}`);
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Workflow read failed with status ${response.status}.`));
  }
  return parseWorkflow(await response.json());
}

export async function fetchLiveWorkflowStatus(): Promise<LiveWorkflowStatus> {
  const [concurrencyResponse, runningResponse] = await Promise.all([
    apiFetch("/api/workflows/concurrency"),
    apiFetch("/api/workflows/executions"),
  ]);

  if (!concurrencyResponse.ok) {
    throw new Error(
      await readErrorMessage(concurrencyResponse, `Workflow concurrency failed with status ${concurrencyResponse.status}.`),
    );
  }
  if (!runningResponse.ok) {
    throw new Error(
      await readErrorMessage(runningResponse, `Running workflows failed with status ${runningResponse.status}.`),
    );
  }

  const concurrency = parseLiveConcurrency(await concurrencyResponse.json());
  const runningIds = parseRunningWorkflowIds(await runningResponse.json());
  const runningWorkflows: WorkflowRecord[] = [];

  for (const workflowId of runningIds) {
    const workflow = await fetchWorkflowById(workflowId);
    if (workflow) {
      runningWorkflows.push(workflow);
    }
  }

  return { concurrency, runningWorkflows };
}
