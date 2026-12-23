import { apiFetch } from "./auth";
export interface StagingVerificationRecord {
  projectId: string;
  taskId: string;
  containerName: string;
  hostPort: number;
  running: boolean;
  statusCode: number;
  body: string;
  greetingFound: boolean;
  healthy: boolean;
  createdAt: string;
  updatedAt: string;
}

export function parseStagingVerification(value: unknown): StagingVerificationRecord {
  if (typeof value !== "object" || value === null) {
    throw new Error("Staging verification response was invalid.");
  }
  const record = value as Record<string, unknown>;
  if (
    typeof record.projectId !== "string" ||
    record.projectId === "" ||
    typeof record.taskId !== "string" ||
    record.taskId === "" ||
    typeof record.containerName !== "string" ||
    record.containerName === "" ||
    typeof record.hostPort !== "number" ||
    typeof record.running !== "boolean" ||
    typeof record.statusCode !== "number" ||
    typeof record.body !== "string" ||
    typeof record.greetingFound !== "boolean" ||
    typeof record.healthy !== "boolean" ||
    typeof record.createdAt !== "string" ||
    typeof record.updatedAt !== "string"
  ) {
    throw new Error("Staging verification response was invalid.");
  }
  return {
    projectId: record.projectId,
    taskId: record.taskId,
    containerName: record.containerName,
    hostPort: record.hostPort,
    running: record.running,
    statusCode: record.statusCode,
    body: record.body,
    greetingFound: record.greetingFound,
    healthy: record.healthy,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

export function formatVerificationFlag(value: boolean): string {
  return value ? "Yes" : "No";
}

export function formatVerificationHealth(healthy: boolean): string {
  return healthy ? "Healthy" : "Unhealthy";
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

export async function fetchTaskStagingVerification(
  projectId: string,
  taskId: string,
): Promise<StagingVerificationRecord | null> {
  const response = await apiFetch(
    `/api/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}/deploy/staging/verify`,
  );
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Staging verification failed with status ${response.status}.`));
  }
  return parseStagingVerification(await response.json());
}

export async function verifyTaskStagingDeployment(
  projectId: string,
  taskId: string,
): Promise<StagingVerificationRecord> {
  const response = await apiFetch(
    `/api/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}/deploy/staging/verify`,
    { method: "POST" },
  );
  const payload: unknown = await response.json();
  if (response.ok || response.status === 502) {
    try {
      return parseStagingVerification(payload);
    } catch (parseError: unknown) {
      if (!response.ok) {
        const record = payload as { message?: unknown; error?: unknown };
        if (typeof record.message === "string" && record.message !== "") {
          throw new Error(record.message);
        }
        if (typeof record.error === "string" && record.error !== "") {
          throw new Error(record.error);
        }
      }
      throw parseError;
    }
  }
  const record = payload as { message?: unknown; error?: unknown };
  if (typeof record.message === "string" && record.message !== "") {
    throw new Error(record.message);
  }
  if (typeof record.error === "string" && record.error !== "") {
    throw new Error(record.error);
  }
  throw new Error(`Staging verification failed with status ${response.status}.`);
}
