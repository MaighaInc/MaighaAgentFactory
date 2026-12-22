import { apiFetch } from "./auth";
export interface ComposeStartRecord {
  id: string;
  status: string;
  createdAt: string;
  projectName: string | null;
  containerName: string | null;
  containerId: string | null;
  hostPort: number | null;
  running: boolean | null;
  statusCode: number | null;
  greetingFound: boolean | null;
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

function parseComposeStartRun(value: unknown): ComposeStartRecord | undefined {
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

  const result = record.result as { dockerComposeStart?: unknown; errors?: unknown };
  const errors = parseErrors(result.errors);
  if (!errors) {
    return undefined;
  }

  const dockerComposeStart = result.dockerComposeStart;
  if (dockerComposeStart === null || dockerComposeStart === undefined) {
    return {
      id: record.id,
      status: record.status,
      createdAt: record.createdAt,
      projectName: null,
      containerName: null,
      containerId: null,
      hostPort: null,
      running: null,
      statusCode: null,
      greetingFound: null,
      body: "",
      errors,
    };
  }

  if (typeof dockerComposeStart !== "object") {
    return undefined;
  }

  const started = dockerComposeStart as Record<string, unknown>;
  if (
    typeof started.projectName !== "string" ||
    typeof started.containerName !== "string" ||
    typeof started.containerId !== "string" ||
    typeof started.hostPort !== "number" ||
    typeof started.running !== "boolean" ||
    typeof started.statusCode !== "number" ||
    typeof started.greetingFound !== "boolean" ||
    typeof started.body !== "string"
  ) {
    return undefined;
  }

  return {
    id: record.id,
    status: record.status,
    createdAt: record.createdAt,
    projectName: started.projectName,
    containerName: started.containerName,
    containerId: started.containerId,
    hostPort: started.hostPort,
    running: started.running,
    statusCode: started.statusCode,
    greetingFound: started.greetingFound,
    body: started.body,
    errors,
  };
}

export function parseComposeStarts(value: unknown): ComposeStartRecord[] {
  if (typeof value !== "object" || value === null) {
    throw new Error("Docker Compose start response was invalid.");
  }

  const runs = (value as { runs?: unknown }).runs;
  if (!Array.isArray(runs)) {
    throw new Error("Docker Compose start response was invalid.");
  }

  const parsed = runs.map(parseComposeStartRun);
  if (parsed.some((entry) => entry === undefined)) {
    throw new Error("Docker Compose start response was invalid.");
  }

  return parsed.filter((entry): entry is ComposeStartRecord => entry !== undefined).reverse();
}

export function latestComposeStart(records: ComposeStartRecord[]): ComposeStartRecord | null {
  return records[0] ?? null;
}

export function formatComposeFlag(value: boolean | null): string {
  if (value === null) {
    return "Not recorded";
  }
  return value ? "Yes" : "No";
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

export async function fetchTaskComposeStarts(projectId: string, taskId: string): Promise<ComposeStartRecord[]> {
  const response = await apiFetch(
    `/api/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}/docker/compose/start`,
  );
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Docker Compose start failed with status ${response.status}.`));
  }
  return parseComposeStarts(await response.json());
}

export async function startTaskCompose(projectId: string, taskId: string): Promise<void> {
  const response = await apiFetch(
    `/api/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}/docker/compose/start`,
    { method: "POST" },
  );
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Docker Compose start failed with status ${response.status}.`));
  }
}
