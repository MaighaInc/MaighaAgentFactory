import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync } from "node:sqlite";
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

export interface ProjectStore {
  createProject(input: CreateProjectInput): ProjectRecord;
  listProjects(): ProjectRecord[];
  getProject(id: string): ProjectRecord | undefined;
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
    )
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
    close(): void {
      database.close();
    },
  };
}
