import { apiFetch } from "./auth";
export interface GithubBranchRecord {
  projectId: string;
  taskId: string;
  branch: string;
  commit: string;
  remoteUrl: string;
  createdAt: string;
  updatedAt: string;
}

export interface GithubPullRequestRecord {
  projectId: string;
  taskId: string;
  number: number;
  title: string;
  htmlUrl: string;
  state: string;
  head: string;
  base: string;
  commit: string;
  createdAt: string;
  updatedAt: string;
}

export function parseGithubBranch(value: unknown): GithubBranchRecord {
  if (typeof value !== "object" || value === null) {
    throw new Error("Published feature branch response was invalid.");
  }
  const record = value as Record<string, unknown>;
  if (
    typeof record.projectId !== "string" ||
    record.projectId === "" ||
    typeof record.taskId !== "string" ||
    record.taskId === "" ||
    typeof record.branch !== "string" ||
    record.branch === "" ||
    typeof record.commit !== "string" ||
    record.commit === "" ||
    typeof record.remoteUrl !== "string" ||
    record.remoteUrl === "" ||
    typeof record.createdAt !== "string" ||
    typeof record.updatedAt !== "string"
  ) {
    throw new Error("Published feature branch response was invalid.");
  }
  return {
    projectId: record.projectId,
    taskId: record.taskId,
    branch: record.branch,
    commit: record.commit,
    remoteUrl: record.remoteUrl,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

export function parseGithubPullRequest(value: unknown): GithubPullRequestRecord {
  if (typeof value !== "object" || value === null) {
    throw new Error("Pull request response was invalid.");
  }
  const record = value as Record<string, unknown>;
  if (
    typeof record.projectId !== "string" ||
    record.projectId === "" ||
    typeof record.taskId !== "string" ||
    record.taskId === "" ||
    typeof record.number !== "number" ||
    !Number.isInteger(record.number) ||
    record.number < 1 ||
    typeof record.title !== "string" ||
    record.title === "" ||
    typeof record.htmlUrl !== "string" ||
    record.htmlUrl === "" ||
    typeof record.state !== "string" ||
    record.state === "" ||
    typeof record.head !== "string" ||
    record.head === "" ||
    typeof record.base !== "string" ||
    record.base === "" ||
    typeof record.commit !== "string" ||
    record.commit === "" ||
    typeof record.createdAt !== "string" ||
    typeof record.updatedAt !== "string"
  ) {
    throw new Error("Pull request response was invalid.");
  }
  return {
    projectId: record.projectId,
    taskId: record.taskId,
    number: record.number,
    title: record.title,
    htmlUrl: record.htmlUrl,
    state: record.state,
    head: record.head,
    base: record.base,
    commit: record.commit,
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

export async function fetchTaskGithubBranch(projectId: string, taskId: string): Promise<GithubBranchRecord | null> {
  const response = await apiFetch(
    `/api/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}/github/branch`,
  );
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Published feature branch failed with status ${response.status}.`));
  }
  return parseGithubBranch(await response.json());
}

export async function publishTaskGithubBranch(projectId: string, taskId: string): Promise<GithubBranchRecord> {
  const response = await apiFetch(
    `/api/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}/github/branch`,
    { method: "POST" },
  );
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Feature branch publish failed with status ${response.status}.`));
  }
  return parseGithubBranch(await response.json());
}

export async function fetchTaskGithubPullRequest(
  projectId: string,
  taskId: string,
): Promise<GithubPullRequestRecord | null> {
  const response = await apiFetch(
    `/api/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}/github/pull-request`,
  );
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Pull request failed with status ${response.status}.`));
  }
  return parseGithubPullRequest(await response.json());
}

export async function openTaskGithubPullRequest(
  projectId: string,
  taskId: string,
): Promise<GithubPullRequestRecord> {
  const response = await apiFetch(
    `/api/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}/github/pull-request`,
    { method: "POST" },
  );
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Pull request could not be opened with status ${response.status}.`));
  }
  return parseGithubPullRequest(await response.json());
}
