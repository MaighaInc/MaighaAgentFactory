export interface CreateProjectInput {
  name: string;
  description: string;
}

export class ProjectValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ProjectValidationError";
  }
}

export function parseCreateProject(value: unknown): CreateProjectInput {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new ProjectValidationError("Project body must be a JSON object.");
  }

  const record = value as Record<string, unknown>;
  if (typeof record.name !== "string") {
    throw new ProjectValidationError("Project name is required.");
  }

  const name = record.name.trim();
  if (name.length === 0) {
    throw new ProjectValidationError("Project name is required.");
  }
  if (name.length > 120) {
    throw new ProjectValidationError("Project name must be 120 characters or fewer.");
  }

  let description = "";
  if (record.description !== undefined) {
    if (typeof record.description !== "string") {
      throw new ProjectValidationError("Project description must be text.");
    }
    description = record.description.trim();
    if (description.length > 2000) {
      throw new ProjectValidationError("Project description must be 2000 characters or fewer.");
    }
  }

  return { name, description };
}
