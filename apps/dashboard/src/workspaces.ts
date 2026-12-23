import { apiFetch } from "./auth";
export interface WorkspaceSummaryRecord {
  projectId: string;
  taskId: string;
  workspacePath: string;
  fileCount: number;
  gitInitialized: boolean;
}

export function parseWorkspaceSummary(value: unknown): WorkspaceSummaryRecord {
  if (typeof value !== "object" || value === null) {
    throw new Error("Workspace list response was invalid.");
  }
  const record = value as Record<string, unknown>;
  if (
    typeof record.projectId !== "string" ||
    record.projectId === "" ||
    typeof record.taskId !== "string" ||
    record.taskId === "" ||
    typeof record.workspacePath !== "string" ||
    record.workspacePath === "" ||
    typeof record.fileCount !== "number" ||
    !Number.isInteger(record.fileCount) ||
    record.fileCount < 0 ||
    typeof record.gitInitialized !== "boolean"
  ) {
    throw new Error("Workspace list response was invalid.");
  }
  return {
    projectId: record.projectId,
    taskId: record.taskId,
    workspacePath: record.workspacePath,
    fileCount: record.fileCount,
    gitInitialized: record.gitInitialized,
  };
}

export function parseWorkspaceList(value: unknown): WorkspaceSummaryRecord[] {
  if (typeof value !== "object" || value === null) {
    throw new Error("Workspace list response was invalid.");
  }
  const record = value as Record<string, unknown>;
  if (!Array.isArray(record.workspaces)) {
    throw new Error("Workspace list response was invalid.");
  }
  return record.workspaces.map((item) => parseWorkspaceSummary(item));
}

export function workspacesForProject(
  workspaces: WorkspaceSummaryRecord[],
  projectId: string,
): WorkspaceSummaryRecord[] {
  return workspaces.filter((workspace) => workspace.projectId === projectId);
}

export function formatWorkspaceFlag(value: boolean): string {
  return value ? "Yes" : "No";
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

export async function fetchAllWorkspaces(): Promise<WorkspaceSummaryRecord[]> {
  const response = await apiFetch("/api/workspaces");
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Workspace list failed with status ${response.status}.`));
  }
  return parseWorkspaceList(await response.json());
}

export async function fetchProjectWorkspaces(projectId: string): Promise<WorkspaceSummaryRecord[]> {
  const response = await apiFetch(`/api/projects/${encodeURIComponent(projectId)}/workspaces`);
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Project workspace list failed with status ${response.status}.`));
  }
  return workspacesForProject(parseWorkspaceList(await response.json()), projectId);
}

export async function fetchWorkspaceFiles(projectId: string, taskId: string): Promise<string[]> {
  const response = await apiFetch(
    `/api/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}/workspace`,
  );
  if (response.status === 404) {
    return [];
  }
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Workspace files failed with status ${response.status}.`));
  }
  const body = (await response.json()) as { files?: unknown };
  if (!Array.isArray(body.files)) {
    throw new Error("Workspace files response was invalid.");
  }
  return body.files.map((item) => {
    if (typeof item !== "object" || item === null || typeof (item as { path?: unknown }).path !== "string") {
      throw new Error("Workspace files response was invalid.");
    }
    return (item as { path: string }).path;
  });
}
