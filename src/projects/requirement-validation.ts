export interface SubmitRequirementInput {
  requirement: string;
}

export class RequirementValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RequirementValidationError";
  }
}

export function parseSubmitRequirement(value: unknown): SubmitRequirementInput {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new RequirementValidationError("Requirement body must be a JSON object.");
  }

  const requirement = (value as { requirement?: unknown }).requirement;
  if (typeof requirement !== "string") {
    throw new RequirementValidationError("Requirement is required.");
  }

  const trimmed = requirement.trim();
  if (trimmed.length === 0) {
    throw new RequirementValidationError("Requirement is required.");
  }
  if (trimmed.length > 4000) {
    throw new RequirementValidationError("Requirement must be 4000 characters or fewer.");
  }

  return { requirement: trimmed };
}

export function taskTitleFromRequirement(requirement: string): string {
  if (requirement.length <= 160) {
    return requirement;
  }

  return `${requirement.slice(0, 157)}...`;
}
