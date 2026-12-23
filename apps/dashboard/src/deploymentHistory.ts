import { apiFetch } from "./auth";
export interface DeploymentHistoryEvent {
  id: string;
  projectId: string;
  taskId: string;
  event: string;
  status: string;
  detail: string;
  createdAt: string;
}

const events = ["registry_pushed", "staging_deployed", "deployment_verified"];
const statuses = ["succeeded", "failed"];

function isDeploymentHistoryEvent(value: unknown): value is DeploymentHistoryEvent {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    typeof record.id === "string" &&
    record.id !== "" &&
    typeof record.projectId === "string" &&
    typeof record.taskId === "string" &&
    typeof record.event === "string" &&
    events.includes(record.event) &&
    typeof record.status === "string" &&
    statuses.includes(record.status) &&
    typeof record.detail === "string" &&
    typeof record.createdAt === "string"
  );
}

export function parseDeploymentHistory(value: unknown): DeploymentHistoryEvent[] {
  if (typeof value !== "object" || value === null) {
    throw new Error("Deployment history response was invalid.");
  }
  const list = (value as { events?: unknown }).events;
  if (!Array.isArray(list) || !list.every(isDeploymentHistoryEvent)) {
    throw new Error("Deployment history response was invalid.");
  }
  return [...list].reverse();
}

export function formatDeploymentEvent(event: string): string {
  if (event === "registry_pushed") {
    return "Registry push";
  }
  if (event === "staging_deployed") {
    return "Staging deployment";
  }
  if (event === "deployment_verified") {
    return "Deployment verification";
  }
  return event;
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

export async function fetchTaskDeploymentHistory(projectId: string, taskId: string): Promise<DeploymentHistoryEvent[]> {
  const response = await apiFetch(
    `/api/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}/deploy/history`,
  );
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Deployment history failed with status ${response.status}.`));
  }
  return parseDeploymentHistory(await response.json());
}

export async function fetchProjectDeploymentHistory(projectId: string): Promise<DeploymentHistoryEvent[]> {
  const response = await apiFetch(`/api/projects/${encodeURIComponent(projectId)}/deploy/history`);
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Project deployment history failed with status ${response.status}.`));
  }
  return parseDeploymentHistory(await response.json());
}
