import { apiFetch } from "./auth";
export interface RegistryPushRecord {
  projectId: string;
  taskId: string;
  registry: string;
  sourceImage: string;
  registryImage: string;
  imageId: string;
  digest: string;
  createdAt: string;
  updatedAt: string;
}

export function parseRegistryPush(value: unknown): RegistryPushRecord {
  if (typeof value !== "object" || value === null) {
    throw new Error("Registry push response was invalid.");
  }
  const record = value as Record<string, unknown>;
  if (
    typeof record.projectId !== "string" ||
    record.projectId === "" ||
    typeof record.taskId !== "string" ||
    record.taskId === "" ||
    typeof record.registry !== "string" ||
    record.registry === "" ||
    typeof record.sourceImage !== "string" ||
    record.sourceImage === "" ||
    typeof record.registryImage !== "string" ||
    record.registryImage === "" ||
    typeof record.imageId !== "string" ||
    record.imageId === "" ||
    typeof record.digest !== "string" ||
    typeof record.createdAt !== "string" ||
    typeof record.updatedAt !== "string"
  ) {
    throw new Error("Registry push response was invalid.");
  }
  return {
    projectId: record.projectId,
    taskId: record.taskId,
    registry: record.registry,
    sourceImage: record.sourceImage,
    registryImage: record.registryImage,
    imageId: record.imageId,
    digest: record.digest,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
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

export async function fetchTaskRegistryPush(projectId: string, taskId: string): Promise<RegistryPushRecord | null> {
  const response = await apiFetch(
    `/api/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}/docker/push`,
  );
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Registry push failed with status ${response.status}.`));
  }
  return parseRegistryPush(await response.json());
}

export async function pushTaskImage(projectId: string, taskId: string): Promise<RegistryPushRecord> {
  const response = await apiFetch(
    `/api/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}/docker/push`,
    { method: "POST" },
  );
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Registry push failed with status ${response.status}.`));
  }
  return parseRegistryPush(await response.json());
}
