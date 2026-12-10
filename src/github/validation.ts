export class GithubValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GithubValidationError";
  }
}

const ownerPattern = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/;
const namePattern = /^[A-Za-z0-9._-]{1,100}$/;

export interface GithubLinkInput {
  owner: string;
  name: string;
}

export interface GithubCreateInput {
  name?: string;
  private: boolean;
}

export function parseGithubOwner(value: unknown): string {
  if (typeof value !== "string" || !ownerPattern.test(value)) {
    throw new GithubValidationError("GitHub owner must be a valid account or organization name.");
  }
  return value;
}

export function parseGithubName(value: unknown): string {
  if (typeof value !== "string" || !namePattern.test(value) || value === "." || value === "..") {
    throw new GithubValidationError("GitHub repository name must use letters, numbers, dots, hyphens, or underscores.");
  }
  return value;
}

export function parseGithubLink(value: unknown): GithubLinkInput {
  if (typeof value !== "object" || value === null) {
    throw new GithubValidationError("GitHub repository link is required.");
  }
  const record = value as Record<string, unknown>;
  return {
    owner: parseGithubOwner(record.owner),
    name: parseGithubName(record.name),
  };
}

export function parseGithubCreate(value: unknown): GithubCreateInput {
  if (value === undefined || value === null) {
    return { private: true };
  }
  if (typeof value !== "object") {
    throw new GithubValidationError("GitHub repository request was invalid.");
  }
  const record = value as Record<string, unknown>;
  const created: GithubCreateInput = {
    private: record.private === undefined ? true : record.private === true,
  };
  if (record.private !== undefined && typeof record.private !== "boolean") {
    throw new GithubValidationError("GitHub repository visibility must be true or false.");
  }
  if (record.name !== undefined) {
    created.name = parseGithubName(record.name);
  }
  return created;
}

export function repositoryNameForProject(project: { id: string; name: string }): string {
  const slug =
    project.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "project";
  return `maigha-${slug}-${project.id.slice(0, 8)}`;
}
