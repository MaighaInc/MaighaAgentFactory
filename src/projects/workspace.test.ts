import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { commitWorkspaceFiles } from "./workspace-git.js";
import { listAllWorkspaces, listProjectWorkspaces, listWorkspaceFiles, writeWorkspaceFiles } from "./workspace.js";

test("writeWorkspaceFiles keeps generated code inside the task workspace", () => {
  const root = mkdtempSync(join(tmpdir(), "maigha-workspace-"));

  try {
    const workspacePath = writeWorkspaceFiles(root, "project-1", "task-1", [
      { name: "package.json", content: "{ \"name\": \"hello-maigha-factory\" }\n" },
      { name: "src/server.js", content: "console.log(\"Hello Maigha AI Factory\");\n" },
    ]);

    assert.equal(workspacePath.startsWith(root), true);
    assert.equal(readFileSync(join(workspacePath, "package.json"), "utf8").includes("hello-maigha-factory"), true);
    const listed = listWorkspaceFiles(root, "project-1", "task-1");
    assert.deepEqual(
      listed?.files.map((file) => file.path),
      ["package.json", "src/server.js"],
    );
    assert.equal(listWorkspaceFiles(root, "project-1", "task-2"), undefined);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("commitWorkspaceFiles initializes Git and commits generated files", () => {
  const root = mkdtempSync(join(tmpdir(), "maigha-workspace-git-"));

  try {
    const workspacePath = writeWorkspaceFiles(root, "project-1", "task-1", [
      { name: "package.json", content: "{ \"name\": \"hello-maigha-factory\" }\n" },
      { name: "server.js", content: "console.log(\"Hello Maigha AI Factory\");\n" },
    ]);
    const committed = commitWorkspaceFiles(workspacePath, "Generate application source");

    assert.equal(committed.branch, "feature/generated-application");
    assert.equal(committed.commit.length, 40);
    const listed = listWorkspaceFiles(root, "project-1", "task-1");
    assert.equal(listed?.files.some((file) => file.path.startsWith(".git")), false);
    assert.equal(listed?.files.some((file) => file.path === "server.js"), true);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("listProjectWorkspaces keeps each project's task workspaces separate", () => {
  const root = mkdtempSync(join(tmpdir(), "maigha-workspace-list-"));

  try {
    const firstPath = writeWorkspaceFiles(root, "project-1", "task-1", [
      { name: "server.js", content: "console.log(\"Hello Maigha AI Factory\");\n" },
    ]);
    commitWorkspaceFiles(firstPath, "Generate application source");
    writeWorkspaceFiles(root, "project-1", "task-2", [
      { name: "package.json", content: "{ \"name\": \"hello-maigha-factory\" }\n" },
      { name: "server.js", content: "console.log(\"Hello Maigha AI Factory\");\n" },
    ]);
    writeWorkspaceFiles(root, "project-2", "task-9", [
      { name: "server.js", content: "console.log(\"Hello from the second project\");\n" },
    ]);

    const firstProject = listProjectWorkspaces(root, "project-1");
    assert.deepEqual(
      firstProject.map((workspace) => workspace.taskId),
      ["task-1", "task-2"],
    );
    assert.equal(firstProject.every((workspace) => workspace.projectId === "project-1"), true);
    assert.equal(firstProject[0]?.gitInitialized, true);
    assert.equal(firstProject[1]?.gitInitialized, false);
    assert.equal(firstProject[1]?.fileCount, 2);
    assert.equal(firstProject.some((workspace) => workspace.taskId === "task-9"), false);

    const secondProject = listProjectWorkspaces(root, "project-2");
    assert.deepEqual(
      secondProject.map((workspace) => `${workspace.projectId}/${workspace.taskId}`),
      ["project-2/task-9"],
    );
    assert.equal(
      readFileSync(join(secondProject[0]?.workspacePath ?? "", "server.js"), "utf8").includes(
        "Hello from the second project",
      ),
      true,
    );
    assert.equal(
      readFileSync(join(firstProject[0]?.workspacePath ?? "", "server.js"), "utf8").includes("Hello Maigha AI Factory"),
      true,
    );

    const all = listAllWorkspaces(root);
    assert.deepEqual(
      all.map((workspace) => `${workspace.projectId}/${workspace.taskId}`),
      ["project-1/task-1", "project-1/task-2", "project-2/task-9"],
    );
    assert.deepEqual(listProjectWorkspaces(root, "project-3"), []);
    assert.deepEqual(listAllWorkspaces(join(root, "missing")), []);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("writeWorkspaceFiles rejects a path outside the task workspace", () => {
  const root = mkdtempSync(join(tmpdir(), "maigha-workspace-"));

  try {
    assert.throws(
      () => writeWorkspaceFiles(root, "project-1", "task-1", [{ name: "../outside.txt", content: "no" }]),
      /outside the project workspace/,
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
