import { apiFetch } from "./auth";
export const workflowStates = [
  "TASK_CREATED",
  "ARCHITECTURE",
  "DEVELOPMENT",
  "TESTING",
  "DOCKER_BUILD",
  "CONTAINER_TEST",
  "HUMAN_APPROVAL",
  "DEPLOYMENT",
  "COMPLETED",
] as const;

export type WorkflowState = (typeof workflowStates)[number];

export interface WorkflowRecord {
  id: string;
  projectId: string;
  taskId: string;
  state: WorkflowState;
  retryCount: number;
  humanInterventionRequired: boolean;
  timedOut: boolean;
  approvalStatus: string;
  createdAt: string;
  updatedAt: string;
}

function isWorkflowRecord(value: unknown): value is WorkflowRecord {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const record = value as Record<string, unknown>;
  return (
    typeof record.id === "string" &&
    record.id !== "" &&
    typeof record.projectId === "string" &&
    typeof record.taskId === "string" &&
    typeof record.state === "string" &&
    (workflowStates as readonly string[]).includes(record.state) &&
    typeof record.retryCount === "number" &&
    typeof record.humanInterventionRequired === "boolean" &&
    typeof record.timedOut === "boolean" &&
    typeof record.approvalStatus === "string" &&
    typeof record.createdAt === "string" &&
    typeof record.updatedAt === "string"
  );
}

export function parseWorkflow(value: unknown): WorkflowRecord {
  if (!isWorkflowRecord(value)) {
    throw new Error("Workflow response was invalid.");
  }
  return value;
}

export function workflowProgress(state: WorkflowState): {
  currentIndex: number;
  total: number;
  percent: number;
} {
  const currentIndex = workflowStates.indexOf(state);
  const total = workflowStates.length;
  const percent = total <= 1 ? 100 : Math.round((currentIndex / (total - 1)) * 100);
  return { currentIndex, total, percent };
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

export async function fetchTaskWorkflow(projectId: string, taskId: string): Promise<WorkflowRecord | null> {
  const response = await apiFetch(
    `/api/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}/workflow`,
  );
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Workflow read failed with status ${response.status}.`));
  }
  return parseWorkflow(await response.json());
}

export async function createTaskWorkflow(projectId: string, taskId: string): Promise<WorkflowRecord> {
  const response = await apiFetch(
    `/api/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}/workflow`,
    { method: "POST" },
  );
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Workflow create failed with status ${response.status}.`));
  }
  return parseWorkflow(await response.json());
}
