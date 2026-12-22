import { apiFetch } from "./auth";
export interface StagingDeploymentRecord {
  projectId: string;
  taskId: string;
  workflowId: string;
  containerName: string;
  containerId: string;
  image: string;
  hostPort: number;
  running: boolean;
  createdAt: string;
  updatedAt: string;
}

export function parseStagingDeployment(value: unknown): StagingDeploymentRecord {
  if (typeof value !== "object" || value === null) {
    throw new Error("Staging deployment response was invalid.");
  }
  const record = value as Record<string, unknown>;
  if (
    typeof record.projectId !== "string" ||
    record.projectId === "" ||
    typeof record.taskId !== "string" ||
    record.taskId === "" ||
    typeof record.workflowId !== "string" ||
    record.workflowId === "" ||
    typeof record.containerName !== "string" ||
    record.containerName === "" ||
    typeof record.containerId !== "string" ||
    typeof record.image !== "string" ||
    record.image === "" ||
    typeof record.hostPort !== "number" ||
    typeof record.running !== "boolean" ||
    typeof record.createdAt !== "string" ||
    typeof record.updatedAt !== "string"
  ) {
    throw new Error("Staging deployment response was invalid.");
  }
  return {
    projectId: record.projectId,
    taskId: record.taskId,
    workflowId: record.workflowId,
    containerName: record.containerName,
    containerId: record.containerId,
    image: record.image,
    hostPort: record.hostPort,
    running: record.running,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

export function formatStagingRunning(running: boolean): string {
  return running ? "Yes" : "No";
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

export async function fetchTaskStagingDeployment(
  projectId: string,
  taskId: string,
): Promise<StagingDeploymentRecord | null> {
  const response = await apiFetch(
    `/api/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}/deploy/staging`,
  );
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Staging deployment failed with status ${response.status}.`));
  }
  return parseStagingDeployment(await response.json());
}

export async function deployTaskToStaging(projectId: string, taskId: string): Promise<StagingDeploymentRecord> {
  const response = await apiFetch(
    `/api/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}/deploy/staging`,
    { method: "POST" },
  );
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Staging deployment failed with status ${response.status}.`));
  }
  return parseStagingDeployment(await response.json());
}
