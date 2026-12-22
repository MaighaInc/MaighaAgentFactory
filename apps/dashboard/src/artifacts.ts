import { apiFetch } from "./auth";
export interface GeneratedArtifact {
  name: string;
  content: string;
  source: string;
}

export interface WorkspaceListing {
  workspacePath: string;
  files: Array<{ path: string; content: string }>;
}

function isWorkspaceFile(value: unknown): value is { path: string; content: string } {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return typeof record.path === "string" && record.path !== "" && typeof record.content === "string";
}

export function parseWorkspace(value: unknown): WorkspaceListing {
  if (typeof value !== "object" || value === null) {
    throw new Error("Workspace response was invalid.");
  }

  const record = value as Record<string, unknown>;
  if (typeof record.workspacePath !== "string" || !Array.isArray(record.files) || !record.files.every(isWorkspaceFile)) {
    throw new Error("Workspace response was invalid.");
  }

  return {
    workspacePath: record.workspacePath,
    files: record.files,
  };
}

function runArtifacts(value: unknown): GeneratedArtifact[] | null {
  if (typeof value !== "object" || value === null) {
    return null;
  }

  const record = value as Record<string, unknown>;
  if (typeof record.agentId !== "string" || typeof record.result !== "object" || record.result === null) {
    return null;
  }

  const artifacts = (record.result as { outputArtifacts?: unknown }).outputArtifacts;
  if (!Array.isArray(artifacts)) {
    return null;
  }

  const collected: GeneratedArtifact[] = [];
  for (const item of artifacts) {
    if (typeof item !== "object" || item === null) {
      return null;
    }
    const artifact = item as Record<string, unknown>;
    if (typeof artifact.name !== "string" || artifact.name === "" || typeof artifact.content !== "string") {
      return null;
    }
    collected.push({
      name: artifact.name,
      content: artifact.content,
      source: record.agentId,
    });
  }
  return collected;
}

export function parseRunArtifacts(value: unknown): GeneratedArtifact[] {
  if (typeof value !== "object" || value === null) {
    throw new Error("Artifact response was invalid.");
  }

  const runs = (value as { runs?: unknown }).runs;
  if (!Array.isArray(runs)) {
    throw new Error("Artifact response was invalid.");
  }

  const artifacts: GeneratedArtifact[] = [];
  for (const run of runs) {
    const parsed = runArtifacts(run);
    if (!parsed) {
      throw new Error("Artifact response was invalid.");
    }
    artifacts.push(...parsed);
  }
  return artifacts;
}

export function collectGeneratedArtifacts(
  workspaceFiles: Array<{ path: string; content: string }>,
  runArtifactsList: GeneratedArtifact[],
): GeneratedArtifact[] {
  const byName = new Map<string, GeneratedArtifact>();

  for (const artifact of runArtifactsList) {
    byName.set(artifact.name, artifact);
  }

  for (const file of workspaceFiles) {
    byName.set(file.path, {
      name: file.path,
      content: file.content,
      source: "workspace",
    });
  }

  return [...byName.values()].sort((left, right) => left.name.localeCompare(right.name));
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

export async function fetchTaskWorkspace(
  projectId: string,
  taskId: string,
): Promise<WorkspaceListing | null> {
  const response = await apiFetch(
    `/api/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}/workspace`,
  );
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Workspace read failed with status ${response.status}.`));
  }
  return parseWorkspace(await response.json());
}

export async function fetchTaskRunArtifacts(projectId: string, taskId: string): Promise<GeneratedArtifact[]> {
  const response = await apiFetch(
    `/api/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}/architect`,
  );
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Artifact list failed with status ${response.status}.`));
  }
  return parseRunArtifacts(await response.json());
}

export async function fetchTaskArtifacts(projectId: string, taskId: string): Promise<GeneratedArtifact[]> {
  const [workspace, runArtifactsList] = await Promise.all([
    fetchTaskWorkspace(projectId, taskId),
    fetchTaskRunArtifacts(projectId, taskId),
  ]);
  return collectGeneratedArtifacts(workspace?.files ?? [], runArtifactsList);
}
