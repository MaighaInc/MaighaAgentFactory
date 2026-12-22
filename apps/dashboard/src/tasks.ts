import { apiFetch } from "./auth";
export const taskStatuses = ["pending", "in_progress", "blocked", "done"] as const;

export type TaskStatus = (typeof taskStatuses)[number];

export interface TaskRecord {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
}

function isTaskRecord(value: unknown): value is TaskRecord {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const record = value as Record<string, unknown>;
  return (
    typeof record.id === "string" &&
    record.id !== "" &&
    typeof record.projectId === "string" &&
    typeof record.title === "string" &&
    typeof record.description === "string" &&
    typeof record.status === "string" &&
    (taskStatuses as readonly string[]).includes(record.status) &&
    typeof record.createdAt === "string" &&
    typeof record.updatedAt === "string"
  );
}

export function parseTask(value: unknown): TaskRecord {
  if (!isTaskRecord(value)) {
    throw new Error("Task response was invalid.");
  }
  return value;
}

export function parseTaskList(value: unknown): TaskRecord[] {
  if (typeof value !== "object" || value === null) {
    throw new Error("Task list response was invalid.");
  }

  const tasks = (value as { tasks?: unknown }).tasks;
  if (!Array.isArray(tasks) || !tasks.every(isTaskRecord)) {
    throw new Error("Task list response was invalid.");
  }

  return tasks;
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

export async function fetchTasks(projectId: string): Promise<TaskRecord[]> {
  const response = await apiFetch(`/api/projects/${encodeURIComponent(projectId)}/tasks`);
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Task list failed with status ${response.status}.`));
  }
  return parseTaskList(await response.json());
}

export async function createTask(
  projectId: string,
  input: { title: string; description: string },
): Promise<TaskRecord> {
  const response = await apiFetch(`/api/projects/${encodeURIComponent(projectId)}/tasks`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Task create failed with status ${response.status}.`));
  }

  return parseTask(await response.json());
}

export async function updateTaskStatus(id: string, status: TaskStatus): Promise<TaskRecord> {
  const response = await apiFetch(`/api/tasks/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ status }),
  });

  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Task update failed with status ${response.status}.`));
  }

  return parseTask(await response.json());
}
