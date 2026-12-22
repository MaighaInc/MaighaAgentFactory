import { apiFetch } from "./auth";
export interface GithubStatusRecord {
  owner: string;
  apiUrl: string;
  tokenConfigured: boolean;
  login: string | null;
  ready: boolean;
}

export interface GithubRepositoryRecord {
  projectId: string;
  owner: string;
  name: string;
  fullName: string;
  htmlUrl: string;
  defaultBranch: string;
  private: boolean;
  createdAt: string;
  updatedAt: string;
}

export function parseGithubStatus(value: unknown): GithubStatusRecord {
  if (typeof value !== "object" || value === null) {
    throw new Error("GitHub status response was invalid.");
  }
  const record = value as Record<string, unknown>;
  if (
    typeof record.owner !== "string" ||
    record.owner === "" ||
    typeof record.apiUrl !== "string" ||
    record.apiUrl === "" ||
    typeof record.tokenConfigured !== "boolean" ||
    !(record.login === null || typeof record.login === "string") ||
    typeof record.ready !== "boolean"
  ) {
    throw new Error("GitHub status response was invalid.");
  }
  return {
    owner: record.owner,
    apiUrl: record.apiUrl,
    tokenConfigured: record.tokenConfigured,
    login: record.login,
    ready: record.ready,
  };
}

export function parseGithubRepository(value: unknown): GithubRepositoryRecord {
  if (typeof value !== "object" || value === null) {
    throw new Error("GitHub repository response was invalid.");
  }
  const record = value as Record<string, unknown>;
  if (
    typeof record.projectId !== "string" ||
    record.projectId === "" ||
    typeof record.owner !== "string" ||
    record.owner === "" ||
    typeof record.name !== "string" ||
    record.name === "" ||
    typeof record.fullName !== "string" ||
    record.fullName === "" ||
    typeof record.htmlUrl !== "string" ||
    record.htmlUrl === "" ||
    typeof record.defaultBranch !== "string" ||
    record.defaultBranch === "" ||
    typeof record.private !== "boolean" ||
    typeof record.createdAt !== "string" ||
    typeof record.updatedAt !== "string"
  ) {
    throw new Error("GitHub repository response was invalid.");
  }
  return {
    projectId: record.projectId,
    owner: record.owner,
    name: record.name,
    fullName: record.fullName,
    htmlUrl: record.htmlUrl,
    defaultBranch: record.defaultBranch,
    private: record.private,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

export function formatGithubFlag(value: boolean): string {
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

export async function fetchGithubStatus(): Promise<GithubStatusRecord> {
  const response = await apiFetch("/api/github/status");
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `GitHub status failed with status ${response.status}.`));
  }
  return parseGithubStatus(await response.json());
}

export async function fetchProjectGithubRepository(projectId: string): Promise<GithubRepositoryRecord | null> {
  const response = await apiFetch(`/api/projects/${encodeURIComponent(projectId)}/github`);
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `GitHub repository failed with status ${response.status}.`));
  }
  return parseGithubRepository(await response.json());
}

export async function linkProjectGithubRepository(
  projectId: string,
  owner: string,
  name: string,
): Promise<GithubRepositoryRecord> {
  const response = await apiFetch(`/api/projects/${encodeURIComponent(projectId)}/github`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ owner, name }),
  });
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `GitHub repository link failed with status ${response.status}.`));
  }
  return parseGithubRepository(await response.json());
}

export async function createProjectGithubRepository(
  projectId: string,
  name: string,
  isPrivate: boolean,
): Promise<GithubRepositoryRecord> {
  const response = await apiFetch(`/api/projects/${encodeURIComponent(projectId)}/github/create`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name, private: isPrivate }),
  });
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `GitHub repository create failed with status ${response.status}.`));
  }
  return parseGithubRepository(await response.json());
}
