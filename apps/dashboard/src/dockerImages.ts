import { apiFetch } from "./auth";
export interface DockerImageRecord {
  id: string;
  status: string;
  createdAt: string;
  imageTag: string | null;
  imageId: string | null;
  logs: string;
  errors: string[];
}

function parseErrors(value: unknown): string[] | undefined {
  if (value === undefined) {
    return [];
  }
  if (!Array.isArray(value) || !value.every((item) => typeof item === "string")) {
    return undefined;
  }
  return value;
}

function parseDockerImageRun(value: unknown): DockerImageRecord | undefined {
  if (typeof value !== "object" || value === null) {
    return undefined;
  }

  const record = value as Record<string, unknown>;
  if (
    typeof record.id !== "string" ||
    record.id === "" ||
    typeof record.status !== "string" ||
    typeof record.createdAt !== "string" ||
    typeof record.result !== "object" ||
    record.result === null
  ) {
    return undefined;
  }

  const result = record.result as { dockerBuild?: unknown; errors?: unknown };
  const errors = parseErrors(result.errors);
  if (!errors) {
    return undefined;
  }

  const dockerBuild = result.dockerBuild;
  if (dockerBuild === null || dockerBuild === undefined) {
    return {
      id: record.id,
      status: record.status,
      createdAt: record.createdAt,
      imageTag: null,
      imageId: null,
      logs: "",
      errors,
    };
  }

  if (typeof dockerBuild !== "object") {
    return undefined;
  }

  const build = dockerBuild as Record<string, unknown>;
  if (typeof build.imageTag !== "string" || typeof build.imageId !== "string" || typeof build.logs !== "string") {
    return undefined;
  }

  return {
    id: record.id,
    status: record.status,
    createdAt: record.createdAt,
    imageTag: build.imageTag,
    imageId: build.imageId,
    logs: build.logs,
    errors,
  };
}

export function parseDockerImages(value: unknown): DockerImageRecord[] {
  if (typeof value !== "object" || value === null) {
    throw new Error("Docker image response was invalid.");
  }

  const runs = (value as { runs?: unknown }).runs;
  if (!Array.isArray(runs)) {
    throw new Error("Docker image response was invalid.");
  }

  const parsed = runs.map(parseDockerImageRun);
  if (parsed.some((entry) => entry === undefined)) {
    throw new Error("Docker image response was invalid.");
  }

  return parsed.filter((entry): entry is DockerImageRecord => entry !== undefined).reverse();
}

export function latestDockerImage(images: DockerImageRecord[]): DockerImageRecord | null {
  return images[0] ?? null;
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

export async function fetchTaskDockerImages(projectId: string, taskId: string): Promise<DockerImageRecord[]> {
  const response = await apiFetch(
    `/api/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}/docker/build`,
  );
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Docker image information failed with status ${response.status}.`));
  }
  return parseDockerImages(await response.json());
}
