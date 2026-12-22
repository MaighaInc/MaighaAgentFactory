import { apiFetch } from "./auth";
export interface ContainerHealthRecord {
  id: string;
  status: string;
  createdAt: string;
  containerName: string | null;
  hostPort: number | null;
  running: boolean | null;
  statusCode: number | null;
  greetingFound: boolean | null;
  healthy: boolean | null;
  body: string;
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

function parseContainerHealthRun(value: unknown): ContainerHealthRecord | undefined {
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

  const result = record.result as { dockerHealth?: unknown; errors?: unknown };
  const errors = parseErrors(result.errors);
  if (!errors) {
    return undefined;
  }

  const dockerHealth = result.dockerHealth;
  if (dockerHealth === null || dockerHealth === undefined) {
    return {
      id: record.id,
      status: record.status,
      createdAt: record.createdAt,
      containerName: null,
      hostPort: null,
      running: null,
      statusCode: null,
      greetingFound: null,
      healthy: null,
      body: "",
      errors,
    };
  }

  if (typeof dockerHealth !== "object") {
    return undefined;
  }

  const health = dockerHealth as Record<string, unknown>;
  if (
    typeof health.containerName !== "string" ||
    typeof health.hostPort !== "number" ||
    typeof health.running !== "boolean" ||
    typeof health.statusCode !== "number" ||
    typeof health.greetingFound !== "boolean" ||
    typeof health.healthy !== "boolean" ||
    typeof health.body !== "string"
  ) {
    return undefined;
  }

  return {
    id: record.id,
    status: record.status,
    createdAt: record.createdAt,
    containerName: health.containerName,
    hostPort: health.hostPort,
    running: health.running,
    statusCode: health.statusCode,
    greetingFound: health.greetingFound,
    healthy: health.healthy,
    body: health.body,
    errors,
  };
}

export function parseContainerHealth(value: unknown): ContainerHealthRecord[] {
  if (typeof value !== "object" || value === null) {
    throw new Error("Container health response was invalid.");
  }

  const runs = (value as { runs?: unknown }).runs;
  if (!Array.isArray(runs)) {
    throw new Error("Container health response was invalid.");
  }

  const parsed = runs.map(parseContainerHealthRun);
  if (parsed.some((entry) => entry === undefined)) {
    throw new Error("Container health response was invalid.");
  }

  return parsed.filter((entry): entry is ContainerHealthRecord => entry !== undefined).reverse();
}

export function latestContainerHealth(records: ContainerHealthRecord[]): ContainerHealthRecord | null {
  return records[0] ?? null;
}

export function formatHealthState(healthy: boolean | null): string {
  if (healthy === null) {
    return "Not recorded";
  }
  return healthy ? "Healthy" : "Unhealthy";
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

export async function fetchTaskContainerHealth(projectId: string, taskId: string): Promise<ContainerHealthRecord[]> {
  const response = await apiFetch(
    `/api/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}/docker/health`,
  );
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Container health failed with status ${response.status}.`));
  }
  return parseContainerHealth(await response.json());
}
