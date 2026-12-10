import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { CreateTaskInput, TaskStatus } from "./task-validation.js";
import type { CreateProjectInput } from "./validation.js";

export interface ProjectRecord {
  id: string;
  name: string;
  description: string;
  status: "draft";
  createdAt: string;
  updatedAt: string;
}

interface ProjectRow {
  id: string;
  name: string;
  description: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface TaskRecord {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
}

interface TaskRow {
  id: string;
  project_id: string;
  title: string;
  description: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface ProjectStore {
  createProject(input: CreateProjectInput): ProjectRecord;
  listProjects(): ProjectRecord[];
  getProject(id: string): ProjectRecord | undefined;
  createTask(projectId: string, input: CreateTaskInput): TaskRecord | undefined;
  listTasks(projectId: string): TaskRecord[];
  getTask(id: string): TaskRecord | undefined;
  updateTaskStatus(id: string, status: TaskStatus): TaskRecord | undefined;
  close(): void;
}

function mapProject(row: ProjectRow): ProjectRecord {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    status: "draft",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapTask(row: TaskRow): TaskRecord {
  return {
    id: row.id,
    projectId: row.project_id,
    title: row.title,
    description: row.description,
    status: row.status as TaskStatus,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function openProjectStore(databasePath: string): ProjectStore {
  if (databasePath !== ":memory:") {
    mkdirSync(dirname(databasePath), { recursive: true });
  }

  const database = new DatabaseSync(databasePath);
  database.exec(`
    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  const insertProject = database.prepare(`
    INSERT INTO projects (id, name, description, status, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const selectProjects = database.prepare(`
    SELECT id, name, description, status, created_at, updated_at
    FROM projects
    ORDER BY created_at DESC, id DESC
  `);
  const selectProject = database.prepare(`
    SELECT id, name, description, status, created_at, updated_at
    FROM projects
    WHERE id = ?
  `);
  const insertTask = database.prepare(`
    INSERT INTO tasks (id, project_id, title, description, status, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const selectTasks = database.prepare(`
    SELECT id, project_id, title, description, status, created_at, updated_at
    FROM tasks
    WHERE project_id = ?
    ORDER BY created_at ASC, id ASC
  `);
  const selectTask = database.prepare(`
    SELECT id, project_id, title, description, status, created_at, updated_at
    FROM tasks
    WHERE id = ?
  `);
  const updateTask = database.prepare(`
    UPDATE tasks
    SET status = ?, updated_at = ?
    WHERE id = ?
  `);

  return {
    createProject(input: CreateProjectInput): ProjectRecord {
      const now = new Date().toISOString();
      const project: ProjectRecord = {
        id: crypto.randomUUID(),
        name: input.name,
        description: input.description,
        status: "draft",
        createdAt: now,
        updatedAt: now,
      };

      insertProject.run(
        project.id,
        project.name,
        project.description,
        project.status,
        project.createdAt,
        project.updatedAt,
      );

      return project;
    },
    listProjects(): ProjectRecord[] {
      return (selectProjects.all() as unknown as ProjectRow[]).map(mapProject);
    },
    getProject(id: string): ProjectRecord | undefined {
      const row = selectProject.get(id) as unknown as ProjectRow | undefined;
      return row ? mapProject(row) : undefined;
    },
    createTask(projectId: string, input: CreateTaskInput): TaskRecord | undefined {
      const project = selectProject.get(projectId) as unknown as ProjectRow | undefined;
      if (!project) {
        return undefined;
      }

      const now = new Date().toISOString();
      const task: TaskRecord = {
        id: crypto.randomUUID(),
        projectId,
        title: input.title,
        description: input.description,
        status: "pending",
        createdAt: now,
        updatedAt: now,
      };

      insertTask.run(
        task.id,
        task.projectId,
        task.title,
        task.description,
        task.status,
        task.createdAt,
        task.updatedAt,
      );

      return task;
    },
    listTasks(projectId: string): TaskRecord[] {
      return (selectTasks.all(projectId) as unknown as TaskRow[]).map(mapTask);
    },
    getTask(id: string): TaskRecord | undefined {
      const row = selectTask.get(id) as unknown as TaskRow | undefined;
      return row ? mapTask(row) : undefined;
    },
    updateTaskStatus(id: string, status: TaskStatus): TaskRecord | undefined {
      const existing = selectTask.get(id) as unknown as TaskRow | undefined;
      if (!existing) {
        return undefined;
      }

      const updatedAt = new Date().toISOString();
      updateTask.run(status, updatedAt, id);
      const updated = selectTask.get(id) as unknown as TaskRow | undefined;
      return updated ? mapTask(updated) : undefined;
    },
    close(): void {
      database.close();
    },
  };
}
