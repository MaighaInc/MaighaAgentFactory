import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, resolve, sep } from "node:path";
import type { AgentArtifact } from "../agents/architect.js";

export interface WorkspaceFile {
  path: string;
  content: string;
}

function assertSafeId(value: string, label: string): void {
  if (!/^[A-Za-z0-9-]+$/.test(value)) {
    throw new Error(`${label} cannot be used as a workspace path.`);
  }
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
