export const taskStatuses = ["pending", "in_progress", "blocked", "done"] as const;

export type TaskStatus = (typeof taskStatuses)[number];

export interface CreateTaskInput {
  title: string;
  description: string;
}

export class TaskValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TaskValidationError";
  }
}

export function parseCreateTask(value: unknown): CreateTaskInput {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new TaskValidationError("Task body must be a JSON object.");
  }

  const record = value as Record<string, unknown>;
  if (typeof record.title !== "string") {
    throw new TaskValidationError("Task title is required.");
  }

  const title = record.title.trim();
  if (title.length === 0) {
    throw new TaskValidationError("Task title is required.");
  }
  if (title.length > 160) {
    throw new TaskValidationError("Task title must be 160 characters or fewer.");
  }

  let description = "";
  if (record.description !== undefined) {
    if (typeof record.description !== "string") {
      throw new TaskValidationError("Task description must be text.");
    }
    description = record.description.trim();
    if (description.length > 2000) {
      throw new TaskValidationError("Task description must be 2000 characters or fewer.");
    }
  }

  return { title, description };
}

export function parseTaskStatus(value: unknown): TaskStatus {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new TaskValidationError("Task body must be a JSON object.");
  }

  const status = (value as Record<string, unknown>).status;
  if (typeof status !== "string" || !(taskStatuses as readonly string[]).includes(status)) {
    throw new TaskValidationError("Task status must be pending, in_progress, blocked, or done.");
  }

  return status as TaskStatus;
}
