import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { writeWorkspaceFiles } from "./workspace.js";
import { commitWorkspaceFiles, featureBranchForTask, publishWorkspaceBranch } from "./workspace-git.js";

test("featureBranchForTask names a feature branch for the task", () => {
  assert.equal(featureBranchForTask("78b4d0c9-611b-41e6-83bb-432000974d3b"), "feature/78b4d0c9-611b-41e6-83bb-432000974d3b");
});

test("publishWorkspaceBranch pushes the generated feature branch to a remote", () => {
  const root = mkdtempSync(join(tmpdir(), "maigha-branch-"));
  const remotePath = join(root, "remote.git");

  try {
    execFileSync("git", ["init", "--bare", remotePath], { encoding: "utf8" });
    const workspacePath = writeWorkspaceFiles(root, "project-1", "task-1", [
      { name: "server.js", content: "console.log(\"Hello Maigha AI Factory\");\n" },
    ]);
    const committed = commitWorkspaceFiles(workspacePath, "Generate application source");
    const published = publishWorkspaceBranch(
      workspacePath,
      remotePath,
      featureBranchForTask("task-1"),
      "",
    );
    const remoteCommit = execFileSync("git", ["rev-parse", "feature/task-1"], {
      cwd: remotePath,
      encoding: "utf8",
    }).trim();
    const remoteFile = execFileSync("git", ["show", "feature/task-1:server.js"], {
      cwd: remotePath,
      encoding: "utf8",
    });

    assert.equal(published.branch, "feature/task-1");
    assert.equal(published.localBranch, "feature/generated-application");
    assert.equal(published.commit, committed.commit);
    assert.equal(remoteCommit, committed.commit);
    assert.equal(remoteFile.includes("Hello Maigha AI Factory"), true);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
