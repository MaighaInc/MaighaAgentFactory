import { existsSync } from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";

export interface WorkspaceGitResult {
  branch: string;
  commit: string;
  message: string;
}

function runGit(workspacePath: string, args: string[]): string {
  return execFileSync("git", args, {
    cwd: workspacePath,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();
}

export function featureBranchForTask(taskId: string): string {
  if (!/^[A-Za-z0-9-]+$/.test(taskId)) {
    throw new Error("Task id cannot be used as a branch name.");
  }
  return `feature/${taskId}`;
}

export function publishWorkspaceBranch(
  workspacePath: string,
  remoteUrl: string,
  branch: string,
  token: string,
): { branch: string; commit: string; localBranch: string } {
  if (!existsSync(join(workspacePath, ".git"))) {
    throw new Error("workspace_git_required");
  }
  if (!/^feature\/[A-Za-z0-9-]+$/.test(branch)) {
    throw new Error("feature_branch_required");
  }

  const localBranch = runGit(workspacePath, ["branch", "--show-current"]);
  if (!localBranch.startsWith("feature/")) {
    throw new Error("feature_branch_required");
  }

  const commit = runGit(workspacePath, ["rev-parse", "HEAD"]);
  const basic = Buffer.from(`x-access-token:${token}`, "utf8").toString("base64");
  const args = token === ""
    ? ["push", remoteUrl, `HEAD:refs/heads/${branch}`]
    : [
        "-c",
        "credential.helper=",
        "-c",
        `http.extraHeader=AUTHORIZATION: basic ${basic}`,
        "push",
        remoteUrl,
        `HEAD:refs/heads/${branch}`,
      ];

  try {
    execFileSync("git", args, {
      cwd: workspacePath,
      encoding: "utf8",
      env: { ...process.env, GIT_TERMINAL_PROMPT: "0" },
      stdio: ["ignore", "pipe", "pipe"],
    });
  } catch (error: unknown) {
    const stderr =
      error && typeof error === "object" && "stderr" in error && typeof error.stderr === "string"
        ? error.stderr
        : "Git push failed.";
    const sanitized = token === "" ? stderr : stderr.split(token).join("[redacted]");
    throw new Error(sanitized.trim() === "" ? "Git push failed." : sanitized.trim());
  }

  return { branch, commit, localBranch };
}

export function commitWorkspaceFiles(workspacePath: string, message: string): WorkspaceGitResult {
  if (!existsSync(join(workspacePath, ".git"))) {
    runGit(workspacePath, ["init", "-b", "feature/generated-application"]);
    runGit(workspacePath, ["config", "user.name", "Maigha Agent Factory"]);
    runGit(workspacePath, ["config", "user.email", "factory@local"]);
  }

  runGit(workspacePath, ["add", "."]);
  const status = runGit(workspacePath, ["status", "--porcelain"]);
  if (status !== "") {
    runGit(workspacePath, ["commit", "-m", message]);
  }

  return {
    branch: runGit(workspacePath, ["branch", "--show-current"]),
    commit: runGit(workspacePath, ["rev-parse", "HEAD"]),
    message,
  };
}
