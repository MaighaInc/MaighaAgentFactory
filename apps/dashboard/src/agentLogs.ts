import { apiFetch } from "./auth";
export interface AgentLogEntry {
  id: string;
  agentId: string;
  status: string;
  createdAt: string;
  durationMs: number;
  errors: string[];
  artifacts: string[];
  message: string;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function artifactNames(value: unknown): string[] | null {
  if (!Array.isArray(value)) {
    return null;
  }

  const names: string[] = [];
  for (const item of value) {
    if (typeof item !== "object" || item === null || typeof (item as { name?: unknown }).name !== "string") {
      return null;
    }
    names.push((item as { name: string }).name);
  }
  return names;
}

export function formatAgentLogMessage(
  agentId: string,
  status: string,
  durationMs: number,
  errors: string[],
  artifacts: string[],
): string {
  const parts = [`${agentId} ${status} in ${durationMs} ms`];
  if (errors.length > 0) {
    parts.push(errors.join("; "));
  }
  if (artifacts.length > 0) {
    parts.push(`Artifacts: ${artifacts.join(", ")}`);
  }
  return parts.join(". ");
}

function parseAgentLogRun(value: unknown): AgentLogEntry | null {
  if (typeof value !== "object" || value === null) {
    return null;
  }

  const record = value as Record<string, unknown>;
  if (
    typeof record.id !== "string" ||
    record.id === "" ||
    typeof record.agentId !== "string" ||
    typeof record.status !== "string" ||
    typeof record.createdAt !== "string" ||
    typeof record.result !== "object" ||
    record.result === null
  ) {
    return null;
  }

  const result = record.result as Record<string, unknown>;
  if (typeof result.durationMs !== "number" || !isStringArray(result.errors)) {
    return null;
  }

  const artifacts = artifactNames(result.outputArtifacts);
  if (!artifacts) {
    return null;
  }

  return {
    id: record.id,
    agentId: record.agentId,
    status: record.status,
    createdAt: record.createdAt,
    durationMs: result.durationMs,
    errors: result.errors,
    artifacts,
    message: formatAgentLogMessage(record.agentId, record.status, result.durationMs, result.errors, artifacts),
  };
}

export function parseAgentLogs(value: unknown): AgentLogEntry[] {
  if (typeof value !== "object" || value === null) {
    throw new Error("Agent log response was invalid.");
  }

  const runs = (value as { runs?: unknown }).runs;
  if (!Array.isArray(runs)) {
    throw new Error("Agent log response was invalid.");
  }

  const logs = runs.map(parseAgentLogRun);
  if (logs.some((entry) => entry === null)) {
    throw new Error("Agent log response was invalid.");
  }

  return logs as AgentLogEntry[];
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

export async function fetchTaskAgentLogs(projectId: string, taskId: string): Promise<AgentLogEntry[]> {
  const response = await apiFetch(
    `/api/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}/architect`,
  );
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Agent logs failed with status ${response.status}.`));
  }
  return parseAgentLogs(await response.json());
}
