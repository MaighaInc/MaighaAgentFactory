import type { FactoryConfig } from "../config.js";

export interface GithubRepository {
  owner: string;
  name: string;
  fullName: string;
  htmlUrl: string;
  defaultBranch: string;
  private: boolean;
}

export interface GithubStatus {
  owner: string;
  apiUrl: string;
  tokenConfigured: boolean;
  login: string | null;
  ready: boolean;
}

export class GithubError extends Error {
  readonly code:
    | "github_unavailable"
    | "github_request_failed"
    | "github_repository_not_found"
    | "github_repository_exists"
    | "github_pull_request_failed";

  constructor(
    code: GithubError["code"],
    message: string,
  ) {
    super(message);
    this.name = "GithubError";
    this.code = code;
  }
}

interface GithubRepoPayload {
  name?: unknown;
  full_name?: unknown;
  html_url?: unknown;
  default_branch?: unknown;
  private?: unknown;
  owner?: { login?: unknown };
}

function mapRepository(payload: GithubRepoPayload, fallbackOwner: string): GithubRepository {
  const name = typeof payload.name === "string" ? payload.name : "";
  const owner =
    payload.owner && typeof payload.owner.login === "string" && payload.owner.login !== ""
      ? payload.owner.login
      : fallbackOwner;
  if (name === "" || typeof payload.full_name !== "string" || typeof payload.html_url !== "string") {
    throw new GithubError("github_request_failed", "GitHub returned an invalid repository.");
  }
  return {
    owner,
    name,
    fullName: payload.full_name,
    htmlUrl: payload.html_url,
    defaultBranch:
      typeof payload.default_branch === "string" && payload.default_branch !== ""
        ? payload.default_branch
        : "main",
    private: payload.private === true,
  };
}

async function githubRequest(
  config: FactoryConfig,
  path: string,
  init: RequestInit = {},
): Promise<{ status: number; body: unknown }> {
  if (config.githubToken === "") {
    throw new GithubError("github_unavailable", "A GitHub token is required.");
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(`${config.githubApiUrl}${path}`, {
      ...init,
      headers: {
        accept: "application/vnd.github+json",
        authorization: `Bearer ${config.githubToken}`,
        "content-type": "application/json",
        "user-agent": "maigha-agent-factory",
        ...(init.headers ?? {}),
      },
      signal: controller.signal,
    });
    const text = await response.text();
    let body: unknown = null;
    if (text !== "") {
      try {
        body = JSON.parse(text) as unknown;
      } catch {
        body = null;
      }
    }
    return { status: response.status, body };
  } catch (error: unknown) {
    if (error instanceof GithubError) {
      throw error;
    }
    throw new GithubError("github_request_failed", "GitHub request failed.");
  } finally {
    clearTimeout(timer);
  }
}

export async function describeGithubStatus(config: FactoryConfig): Promise<GithubStatus> {
  if (config.githubToken === "") {
    return {
      owner: config.githubOwner,
      apiUrl: config.githubApiUrl,
      tokenConfigured: false,
      login: null,
      ready: false,
    };
  }

  const result = await githubRequest(config, "/user");
  if (result.status !== 200 || typeof result.body !== "object" || result.body === null) {
    throw new GithubError("github_request_failed", "GitHub authentication failed.");
  }
  const login = (result.body as { login?: unknown }).login;
  return {
    owner: config.githubOwner,
    apiUrl: config.githubApiUrl,
    tokenConfigured: true,
    login: typeof login === "string" ? login : null,
    ready: typeof login === "string" && login !== "",
  };
}

export async function listGithubRepositories(config: FactoryConfig): Promise<GithubRepository[]> {
  const owner = encodeURIComponent(config.githubOwner);
  let result = await githubRequest(config, `/orgs/${owner}/repos?per_page=100`);
  if (result.status === 404) {
    result = await githubRequest(config, `/users/${owner}/repos?per_page=100`);
  }
  if (result.status !== 200 || !Array.isArray(result.body)) {
    throw new GithubError("github_request_failed", "GitHub repositories could not be listed.");
  }
  return result.body.map((item) => mapRepository(item as GithubRepoPayload, config.githubOwner));
}

export async function getGithubRepository(
  config: FactoryConfig,
  owner: string,
  name: string,
): Promise<GithubRepository> {
  const result = await githubRequest(
    config,
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}`,
  );
  if (result.status === 404) {
    throw new GithubError("github_repository_not_found", "GitHub repository was not found.");
  }
  if (result.status !== 200 || typeof result.body !== "object" || result.body === null) {
    throw new GithubError("github_request_failed", "GitHub repository could not be read.");
  }
  return mapRepository(result.body as GithubRepoPayload, owner);
}

export interface GithubPullRequest {
  number: number;
  title: string;
  htmlUrl: string;
  state: string;
  head: string;
  base: string;
}

interface GithubPullPayload {
  number?: unknown;
  title?: unknown;
  html_url?: unknown;
  state?: unknown;
  head?: { ref?: unknown };
  base?: { ref?: unknown };
}

function mapPullRequest(payload: GithubPullPayload): GithubPullRequest {
  if (
    typeof payload.number !== "number" ||
    typeof payload.title !== "string" ||
    typeof payload.html_url !== "string" ||
    typeof payload.state !== "string"
  ) {
    throw new GithubError("github_pull_request_failed", "GitHub returned an invalid pull request.");
  }
  return {
    number: payload.number,
    title: payload.title,
    htmlUrl: payload.html_url,
    state: payload.state,
    head: typeof payload.head?.ref === "string" ? payload.head.ref : "",
    base: typeof payload.base?.ref === "string" ? payload.base.ref : "",
  };
}

export async function findOpenGithubPullRequest(
  config: FactoryConfig,
  owner: string,
  name: string,
  head: string,
): Promise<GithubPullRequest | undefined> {
  const query = new URLSearchParams({
    state: "open",
    head: `${owner}:${head}`,
  });
  const result = await githubRequest(
    config,
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}/pulls?${query.toString()}`,
  );
  if (result.status !== 200 || !Array.isArray(result.body)) {
    throw new GithubError("github_pull_request_failed", "GitHub pull requests could not be listed.");
  }
  const first = result.body[0];
  if (!first || typeof first !== "object") {
    return undefined;
  }
  return mapPullRequest(first as GithubPullPayload);
}

export async function createGithubPullRequest(
  config: FactoryConfig,
  owner: string,
  name: string,
  input: { title: string; head: string; base: string; body: string },
): Promise<GithubPullRequest> {
  const result = await githubRequest(
    config,
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}/pulls`,
    {
      method: "POST",
      body: JSON.stringify(input),
    },
  );
  if (result.status === 422) {
    const existing = await findOpenGithubPullRequest(config, owner, name, input.head);
    if (existing) {
      return existing;
    }
    throw new GithubError("github_pull_request_failed", "GitHub pull request could not be created.");
  }
  if (result.status !== 201 || typeof result.body !== "object" || result.body === null) {
    throw new GithubError("github_pull_request_failed", "GitHub pull request could not be created.");
  }
  return mapPullRequest(result.body as GithubPullPayload);
}

export async function createGithubRepository(
  config: FactoryConfig,
  name: string,
  description: string,
  isPrivate: boolean,
): Promise<GithubRepository> {
  const payload = JSON.stringify({
    name,
    description,
    private: isPrivate,
    auto_init: true,
  });
  const owner = encodeURIComponent(config.githubOwner);
  let result = await githubRequest(config, `/orgs/${owner}/repos`, {
    method: "POST",
    body: payload,
  });
  if (result.status === 404) {
    result = await githubRequest(config, "/user/repos", {
      method: "POST",
      body: payload,
    });
  }
  if (result.status === 422) {
    throw new GithubError("github_repository_exists", "GitHub repository already exists.");
  }
  if (result.status !== 201 || typeof result.body !== "object" || result.body === null) {
    throw new GithubError("github_request_failed", "GitHub repository could not be created.");
  }
  return mapRepository(result.body as GithubRepoPayload, config.githubOwner);
}
