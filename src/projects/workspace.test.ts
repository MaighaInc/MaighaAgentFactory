import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { commitWorkspaceFiles } from "./workspace-git.js";
import { listWorkspaceFiles, writeWorkspaceFiles } from "./workspace.js";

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
