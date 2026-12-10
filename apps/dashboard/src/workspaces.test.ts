import assert from "node:assert/strict";
import test from "node:test";
import {
  formatWorkspaceFlag,
  parseWorkspaceList,
  parseWorkspaceSummary,
  workspacesForProject,
} from "./workspaces";

const first = {
  projectId: "project-1",
  taskId: "task-1",
  workspacePath: "data/workspaces/project-1/task-1",
  fileCount: 6,
  gitInitialized: true,
};

const second = {
  projectId: "project-2",
  taskId: "task-9",
  workspacePath: "data/workspaces/project-2/task-9",
  fileCount: 2,
  gitInitialized: false,
};

test("parseWorkspaceSummary reads an isolated workspace", () => {
  const record = parseWorkspaceSummary(first);
  assert.equal(record.workspacePath, "data/workspaces/project-1/task-1");
  assert.equal(record.fileCount, 6);
  assert.equal(formatWorkspaceFlag(record.gitInitialized), "Yes");
});

test("parseWorkspaceSummary keeps a workspace without Git", () => {
  const record = parseWorkspaceSummary(second);
  assert.equal(record.gitInitialized, false);
  assert.equal(formatWorkspaceFlag(record.gitInitialized), "No");
});

test("parseWorkspaceList reads workspace summaries", () => {
  const records = parseWorkspaceList({ workspaces: [first, second] });
  assert.equal(records.length, 2);
  assert.equal(records[1]?.taskId, "task-9");
});

test("parseWorkspaceList accepts an empty list", () => {
  assert.deepEqual(parseWorkspaceList({ workspaces: [] }), []);
});

test("workspacesForProject keeps one project's workspaces", () => {
  const records = workspacesForProject(parseWorkspaceList({ workspaces: [first, second] }), "project-1");
  assert.deepEqual(
    records.map((workspace) => workspace.taskId),
    ["task-1"],
  );
  assert.equal(records.some((workspace) => workspace.projectId === "project-2"), false);
});

test("parseWorkspaceSummary rejects an invalid payload", () => {
  assert.throws(() => parseWorkspaceSummary({ projectId: "project-1" }), /invalid/);
});

test("parseWorkspaceList rejects an invalid payload", () => {
  assert.throws(() => parseWorkspaceList({ workspaces: "missing" }), /invalid/);
});
