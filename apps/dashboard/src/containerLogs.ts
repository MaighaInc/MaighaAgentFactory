import { apiFetch } from "./auth";
export interface ContainerLogRecord {
  id: string;
  status: string;
  createdAt: string;
  containerName: string | null;
  imageTag: string | null;
  logs: string;
  startupFound: boolean | null;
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

function parseContainerLogRun(value: unknown): ContainerLogRecord | undefined {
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

  const result = record.result as { dockerLogs?: unknown; errors?: unknown };
  const errors = parseErrors(result.errors);
  if (!errors) {
    return undefined;
  }

  const dockerLogs = result.dockerLogs;
  if (dockerLogs === null || dockerLogs === undefined) {
    return {
      id: record.id,
      status: record.status,
      createdAt: record.createdAt,
      containerName: null,
      imageTag: null,
      logs: "",
      startupFound: null,
      errors,
    };
  }

  if (typeof dockerLogs !== "object") {
    return undefined;
  }

  const captured = dockerLogs as Record<string, unknown>;
  if (
    typeof captured.containerName !== "string" ||
    typeof captured.imageTag !== "string" ||
    typeof captured.logs !== "string" ||
    typeof captured.startupFound !== "boolean"
  ) {
    return undefined;
  }

  return {
    id: record.id,
    status: record.status,
    createdAt: record.createdAt,
    containerName: captured.containerName,
    imageTag: captured.imageTag,
    logs: captured.logs,
    startupFound: captured.startupFound,
    errors,
  };
}

export function parseContainerLogs(value: unknown): ContainerLogRecord[] {
  if (typeof value !== "object" || value === null) {
    throw new Error("Container log response was invalid.");
  }

  const runs = (value as { runs?: unknown }).runs;
  if (!Array.isArray(runs)) {
    throw new Error("Container log response was invalid.");
  }

  const parsed = runs.map(parseContainerLogRun);
  if (parsed.some((entry) => entry === undefined)) {
    throw new Error("Container log response was invalid.");
  }

  return parsed.filter((entry): entry is ContainerLogRecord => entry !== undefined).reverse();
}

export function latestContainerLogs(records: ContainerLogRecord[]): ContainerLogRecord | null {
  return records[0] ?? null;
}

export function formatStartupFound(startupFound: boolean | null): string {
  if (startupFound === null) {
    return "Not recorded";
  }
  return startupFound ? "Yes" : "No";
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

export async function fetchTaskContainerLogs(projectId: string, taskId: string): Promise<ContainerLogRecord[]> {
  const response = await apiFetch(
    `/api/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}/docker/logs`,
  );
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Container logs failed with status ${response.status}.`));
  }
  return parseContainerLogs(await response.json());
}
