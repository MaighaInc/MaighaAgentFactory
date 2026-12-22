import { apiFetch } from "./auth";
import { workflowStates, type WorkflowState } from "./workflows";

export type WorkflowRecoveryReason = "completed" | "timed_out" | "human_intervention" | "stored_state";
export type WorkflowRecoveryAction = "restore" | "resume" | "none";

export interface WorkflowRecoveryRecord {
  id: string;
  projectId: string;
  taskId: string;
  state: WorkflowState;
  retryCount: number;
  humanInterventionRequired: boolean;
  timedOut: boolean;
  updatedAt: string;
}

export interface WorkflowRecoveryPlan {
  workflowId: string;
  state: WorkflowState;
  recoverable: boolean;
  action: WorkflowRecoveryAction;
  reason: WorkflowRecoveryReason;
  retryCount: number;
  humanInterventionRequired: boolean;
  timedOut: boolean;
}

export interface WorkflowRecoveryResult {
  workflowId: string;
  recovered: boolean;
  action: WorkflowRecoveryAction;
  reason: WorkflowRecoveryReason;
  state: WorkflowState;
  retryCount: number;
  humanInterventionRequired: boolean;
  timedOut: boolean;
}

const reasons: WorkflowRecoveryReason[] = ["completed", "timed_out", "human_intervention", "stored_state"];
const actions: WorkflowRecoveryAction[] = ["restore", "resume", "none"];

function isState(value: unknown): value is WorkflowState {
  return typeof value === "string" && (workflowStates as readonly string[]).includes(value);
}

function isReason(value: unknown): value is WorkflowRecoveryReason {
  return typeof value === "string" && reasons.includes(value as WorkflowRecoveryReason);
}

function isAction(value: unknown): value is WorkflowRecoveryAction {
  return typeof value === "string" && actions.includes(value as WorkflowRecoveryAction);
}

function isCount(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

export function parseWorkflowRecoveryRecord(value: unknown): WorkflowRecoveryRecord {
  if (typeof value !== "object" || value === null) {
    throw new Error("Workflow recovery response was invalid.");
  }
  const record = value as Record<string, unknown>;
  if (
    typeof record.id !== "string" ||
    record.id === "" ||
    typeof record.projectId !== "string" ||
    record.projectId === "" ||
    typeof record.taskId !== "string" ||
    record.taskId === "" ||
    !isState(record.state) ||
    !isCount(record.retryCount) ||
    typeof record.humanInterventionRequired !== "boolean" ||
    typeof record.timedOut !== "boolean" ||
    typeof record.updatedAt !== "string" ||
    record.updatedAt === ""
  ) {
    throw new Error("Workflow recovery response was invalid.");
  }
  return {
    id: record.id,
    projectId: record.projectId,
    taskId: record.taskId,
    state: record.state,
    retryCount: record.retryCount,
    humanInterventionRequired: record.humanInterventionRequired,
    timedOut: record.timedOut,
    updatedAt: record.updatedAt,
  };
}

export function parseWorkflowRecoveryList(value: unknown): WorkflowRecoveryRecord[] {
  if (typeof value !== "object" || value === null) {
    throw new Error("Workflow recovery response was invalid.");
  }
  const record = value as Record<string, unknown>;
  if (!Array.isArray(record.workflows)) {
    throw new Error("Workflow recovery response was invalid.");
  }
  return record.workflows.map((item) => parseWorkflowRecoveryRecord(item));
}

export function parseWorkflowRecoveryPlan(value: unknown): WorkflowRecoveryPlan {
  if (typeof value !== "object" || value === null) {
    throw new Error("Workflow recovery response was invalid.");
  }
  const record = value as Record<string, unknown>;
  if (
    typeof record.workflowId !== "string" ||
    record.workflowId === "" ||
    !isState(record.state) ||
    typeof record.recoverable !== "boolean" ||
    !isAction(record.action) ||
    !isReason(record.reason) ||
    !isCount(record.retryCount) ||
    typeof record.humanInterventionRequired !== "boolean" ||
    typeof record.timedOut !== "boolean"
  ) {
    throw new Error("Workflow recovery response was invalid.");
  }
  return {
    workflowId: record.workflowId,
    state: record.state,
    recoverable: record.recoverable,
    action: record.action,
    reason: record.reason,
    retryCount: record.retryCount,
    humanInterventionRequired: record.humanInterventionRequired,
    timedOut: record.timedOut,
  };
}

export function parseWorkflowRecoveryResult(value: unknown): WorkflowRecoveryResult {
  if (typeof value !== "object" || value === null) {
    throw new Error("Workflow recovery response was invalid.");
  }
  const record = value as Record<string, unknown>;
  const workflow = record.workflow;
  if (
    typeof record.workflowId !== "string" ||
    record.workflowId === "" ||
    typeof record.recovered !== "boolean" ||
    !isAction(record.action) ||
    !isReason(record.reason) ||
    typeof workflow !== "object" ||
    workflow === null
  ) {
    throw new Error("Workflow recovery response was invalid.");
  }
  const restored = workflow as Record<string, unknown>;
  if (
    !isState(restored.state) ||
    !isCount(restored.retryCount) ||
    typeof restored.humanInterventionRequired !== "boolean" ||
    typeof restored.timedOut !== "boolean"
  ) {
    throw new Error("Workflow recovery response was invalid.");
  }
  return {
    workflowId: record.workflowId,
    recovered: record.recovered,
    action: record.action,
    reason: record.reason,
    state: restored.state,
    retryCount: restored.retryCount,
    humanInterventionRequired: restored.humanInterventionRequired,
    timedOut: restored.timedOut,
  };
}

export function formatWorkflowRecoveryAction(action: WorkflowRecoveryAction): string {
  if (action === "restore") {
    return "Restore";
  }
  if (action === "resume") {
    return "Resume";
  }
  return "None";
}

export function formatWorkflowRecoveryReason(reason: WorkflowRecoveryReason): string {
  if (reason === "timed_out") {
    return "Timed out";
  }
  if (reason === "human_intervention") {
    return "Human intervention";
  }
  if (reason === "stored_state") {
    return "Stored state";
  }
  return "Completed";
}

export function formatWorkflowRecoveryFlag(value: boolean): string {
  return value ? "Yes" : "No";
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

export async function fetchWorkflowRecoveryList(): Promise<WorkflowRecoveryRecord[]> {
  const response = await apiFetch("/api/workflows/recovery");
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Workflow recovery list failed with status ${response.status}.`));
  }
  return parseWorkflowRecoveryList(await response.json());
}

export async function fetchWorkflowRecoveryPlan(workflowId: string): Promise<WorkflowRecoveryPlan> {
  const response = await apiFetch(`/api/workflows/${encodeURIComponent(workflowId)}/recovery`);
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Workflow recovery plan failed with status ${response.status}.`));
  }
  return parseWorkflowRecoveryPlan(await response.json());
}

export async function recoverWorkflow(workflowId: string): Promise<WorkflowRecoveryResult> {
  const response = await apiFetch(`/api/workflows/${encodeURIComponent(workflowId)}/recover`, {
    method: "POST",
  });
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Workflow recovery failed with status ${response.status}.`));
  }
  return parseWorkflowRecoveryResult(await response.json());
}
