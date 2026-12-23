import { apiFetch } from "./auth";
export type WorkflowHistoryEventName =
  | "created"
  | "advanced"
  | "retried"
  | "retry_limit_reached"
  | "timed_out"
  | "recovered"
  | "approval_requested"
  | "approved"
  | "rejected";

export interface WorkflowHistoryEvent {
  id: string;
  workflowId: string;
  event: WorkflowHistoryEventName;
  fromState: string;
  toState: string;
  detail: string;
  createdAt: string;
}

export interface WorkflowHistoryRecord {
  workflowId: string;
  events: WorkflowHistoryEvent[];
}

const events: WorkflowHistoryEventName[] = [
  "created",
  "advanced",
  "retried",
  "retry_limit_reached",
  "timed_out",
  "recovered",
  "approval_requested",
  "approved",
  "rejected",
];

function isEventName(value: unknown): value is WorkflowHistoryEventName {
  return typeof value === "string" && events.includes(value as WorkflowHistoryEventName);
}

export function parseWorkflowHistoryEvent(value: unknown): WorkflowHistoryEvent {
  if (typeof value !== "object" || value === null) {
    throw new Error("Workflow history response was invalid.");
  }
  const record = value as Record<string, unknown>;
  if (
    typeof record.id !== "string" ||
    record.id === "" ||
    typeof record.workflowId !== "string" ||
    record.workflowId === "" ||
    !isEventName(record.event) ||
    typeof record.fromState !== "string" ||
    typeof record.toState !== "string" ||
    typeof record.detail !== "string" ||
    typeof record.createdAt !== "string" ||
    record.createdAt === ""
  ) {
    throw new Error("Workflow history response was invalid.");
  }
  return {
    id: record.id,
    workflowId: record.workflowId,
    event: record.event,
    fromState: record.fromState,
    toState: record.toState,
    detail: record.detail,
    createdAt: record.createdAt,
  };
}

export function parseWorkflowHistory(value: unknown): WorkflowHistoryRecord {
  if (typeof value !== "object" || value === null) {
    throw new Error("Workflow history response was invalid.");
  }
  const record = value as Record<string, unknown>;
  if (typeof record.workflowId !== "string" || record.workflowId === "" || !Array.isArray(record.events)) {
    throw new Error("Workflow history response was invalid.");
  }
  return {
    workflowId: record.workflowId,
    events: record.events.map((item) => parseWorkflowHistoryEvent(item)),
  };
}

export function formatWorkflowHistoryEvent(event: WorkflowHistoryEventName): string {
  if (event === "created") {
    return "Created";
  }
  if (event === "advanced") {
    return "Advanced";
  }
  if (event === "retried") {
    return "Retried";
  }
  if (event === "retry_limit_reached") {
    return "Retry limit reached";
  }
  if (event === "timed_out") {
    return "Timed out";
  }
  if (event === "recovered") {
    return "Recovered";
  }
  if (event === "approval_requested") {
    return "Approval requested";
  }
  if (event === "approved") {
    return "Approved";
  }
  return "Rejected";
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

export async function fetchWorkflowHistory(workflowId: string): Promise<WorkflowHistoryRecord> {
  const response = await apiFetch(`/api/workflows/${encodeURIComponent(workflowId)}/history`);
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Workflow history failed with status ${response.status}.`));
  }
  return parseWorkflowHistory(await response.json());
}
