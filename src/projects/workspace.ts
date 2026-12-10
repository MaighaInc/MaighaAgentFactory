import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve, sep } from "node:path";
import type { AgentArtifact } from "../agents/architect.js";

export interface WorkspaceFile {
  path: string;
  content: string;
}

function isSafeId(value: string): boolean {
  return /^[A-Za-z0-9-]+$/.test(value);
}

function assertSafeId(value: string, label: string): void {
  if (!isSafeId(value)) {
    throw new Error(`${label} cannot be used as a workspace path.`);
  }
}

export interface WorkspaceSummary {
  projectId: string;
  taskId: string;
  workspacePath: string;
  fileCount: number;
  gitInitialized: boolean;
}

function isInside(parent: string, target: string): boolean {
  const normalizedParent = parent.endsWith(sep) ? parent : `${parent}${sep}`;
  return target === parent || target.startsWith(normalizedParent);
}

export function workspacePathFor(workspaceRoot: string, projectId: string, taskId: string): string {
  assertSafeId(projectId, "Project id");
  assertSafeId(taskId, "Task id");

  const root = resolve(workspaceRoot);
  const workspacePath = resolve(root, projectId, taskId);
  if (!isInside(root, workspacePath)) {
    throw new Error("Workspace path is outside the workspace root.");
  }

  return workspacePath;
}

export function writeWorkspaceFiles(
  workspaceRoot: string,
  projectId: string,
  taskId: string,
  files: AgentArtifact[],
): string {
  const workspacePath = workspacePathFor(workspaceRoot, projectId, taskId);
  mkdirSync(workspacePath, { recursive: true });

  for (const file of files) {
    const target = resolve(workspacePath, file.name);
    if (!isInside(workspacePath, target) || target === workspacePath) {
      throw new Error(`Generated file path "${file.name}" is outside the project workspace.`);
    }
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, file.content, "utf8");
  }

  return workspacePath;
}

function collectFiles(directory: string, workspacePath: string): WorkspaceFile[] {
  const entries = readdirSync(directory, { withFileTypes: true });
  const files: WorkspaceFile[] = [];

  for (const entry of entries) {
    const fullPath = resolve(directory, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === ".git") {
        continue;
      }
      files.push(...collectFiles(fullPath, workspacePath));
      continue;
    }
    if (!entry.isFile()) {
      continue;
    }

    const relativePath = fullPath.slice(workspacePath.length + 1).split(sep).join("/");
    files.push({
      path: relativePath,
      content: readFileSync(fullPath, "utf8"),
    });
  }

  return files.sort((left, right) => left.path.localeCompare(right.path));
}

export function listWorkspaceFiles(
  workspaceRoot: string,
  projectId: string,
  taskId: string,
): { workspacePath: string; files: WorkspaceFile[] } | undefined {
  const workspacePath = workspacePathFor(workspaceRoot, projectId, taskId);
  try {
    if (!statSync(workspacePath).isDirectory()) {
      return undefined;
    }
  } catch {
    return undefined;
  }

  return {
    workspacePath,
    files: collectFiles(workspacePath, workspacePath),
  };
}

function directoryNames(directory: string): string[] {
  try {
    return readdirSync(directory, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && isSafeId(entry.name))
      .map((entry) => entry.name)
      .sort((left, right) => left.localeCompare(right));
  } catch {
    return [];
  }
}

function summarizeWorkspace(
  workspaceRoot: string,
  projectId: string,
  taskId: string,
): WorkspaceSummary | undefined {
  const listed = listWorkspaceFiles(workspaceRoot, projectId, taskId);
  if (!listed) {
    return undefined;
  }

  return {
    projectId,
    taskId,
    workspacePath: listed.workspacePath,
    fileCount: listed.files.length,
    gitInitialized: existsSync(join(listed.workspacePath, ".git")),
  };
}

export function listProjectWorkspaces(workspaceRoot: string, projectId: string): WorkspaceSummary[] {
  assertSafeId(projectId, "Project id");
  const projectPath = resolve(workspaceRoot, projectId);
  return directoryNames(projectPath)
    .map((taskId) => summarizeWorkspace(workspaceRoot, projectId, taskId))
    .filter((workspace): workspace is WorkspaceSummary => workspace !== undefined);
}

export function listAllWorkspaces(workspaceRoot: string): WorkspaceSummary[] {
  const root = resolve(workspaceRoot);
  return directoryNames(root).flatMap((projectId) => listProjectWorkspaces(workspaceRoot, projectId));
}
