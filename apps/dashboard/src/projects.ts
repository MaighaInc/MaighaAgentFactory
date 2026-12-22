import { apiFetch } from "./auth";
export interface ProjectRecord {
  id: string;
  name: string;
  description: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

function isProjectRecord(value: unknown): value is ProjectRecord {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const record = value as Record<string, unknown>;
  return (
    typeof record.id === "string" &&
    record.id !== "" &&
    typeof record.name === "string" &&
    typeof record.description === "string" &&
    typeof record.status === "string" &&
    typeof record.createdAt === "string" &&
    typeof record.updatedAt === "string"
  );
}

export function parseProject(value: unknown): ProjectRecord {
  if (!isProjectRecord(value)) {
    throw new Error("Project response was invalid.");
  }
  return value;
}

export function parseProjectList(value: unknown): ProjectRecord[] {
  if (typeof value !== "object" || value === null) {
    throw new Error("Project list response was invalid.");
  }

  const projects = (value as { projects?: unknown }).projects;
  if (!Array.isArray(projects) || !projects.every(isProjectRecord)) {
    throw new Error("Project list response was invalid.");
  }

  return projects;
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

export async function fetchProjects(): Promise<ProjectRecord[]> {
  const response = await apiFetch("/api/projects");
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Project list failed with status ${response.status}.`));
  }
  return parseProjectList(await response.json());
}

export async function fetchProject(id: string): Promise<ProjectRecord> {
  const response = await apiFetch(`/api/projects/${encodeURIComponent(id)}`);
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Project detail failed with status ${response.status}.`));
  }
  return parseProject(await response.json());
}

export async function createProject(input: { name: string; description: string }): Promise<ProjectRecord> {
  const response = await apiFetch("/api/projects", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Project create failed with status ${response.status}.`));
  }

  return parseProject(await response.json());
}
