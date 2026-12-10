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
  pushWorkspaceRef(workspacePath, remoteUrl, branch, token, false);
  return { branch, commit, localBranch };
}

function networkGitArgs(token: string, args: string[]): string[] {
  if (token === "") {
    return args;
  }
  const basic = Buffer.from(`x-access-token:${token}`, "utf8").toString("base64");
  return ["-c", "credential.helper=", "-c", `http.extraHeader=AUTHORIZATION: basic ${basic}`, ...args];
}

function runNetworkGit(workspacePath: string, token: string, args: string[]): string {
  try {
    return execFileSync("git", networkGitArgs(token, args), {
      cwd: workspacePath,
      encoding: "utf8",
      env: { ...process.env, GIT_TERMINAL_PROMPT: "0" },
      stdio: ["ignore", "pipe", "pipe"],
    }).trim();
  } catch (error: unknown) {
    const stderr =
      error && typeof error === "object" && "stderr" in error && typeof error.stderr === "string"
        ? error.stderr
        : "Git remote operation failed.";
    const sanitized = token === "" ? stderr : stderr.split(token).join("[redacted]");
    throw new Error(sanitized.trim() === "" ? "Git remote operation failed." : sanitized.trim());
  }
}

function pushWorkspaceRef(
  workspacePath: string,
  remoteUrl: string,
  branch: string,
  token: string,
  force: boolean,
): void {
  const args = force
    ? ["push", "--force", remoteUrl, `HEAD:refs/heads/${branch}`]
    : ["push", remoteUrl, `HEAD:refs/heads/${branch}`];
  runNetworkGit(workspacePath, token, args);
}

export function preparePullRequestBranch(
  workspacePath: string,
  remoteUrl: string,
  branch: string,
  baseBranch: string,
  token: string,
): { branch: string; commit: string } {
  if (!existsSync(join(workspacePath, ".git"))) {
    throw new Error("workspace_git_required");
  }
  if (!/^feature\/[A-Za-z0-9-]+$/.test(branch)) {
    throw new Error("feature_branch_required");
  }
  if (!/^[A-Za-z0-9._/-]+$/.test(baseBranch) || baseBranch.startsWith("-") || baseBranch.includes("..")) {
    throw new Error("base_branch_required");
  }

  const localBranch = runGit(workspacePath, ["branch", "--show-current"]);
  if (!localBranch.startsWith("feature/")) {
    throw new Error("feature_branch_required");
  }
  const generatedCommit = runGit(workspacePath, ["rev-parse", "HEAD"]);

  try {
    runNetworkGit(workspacePath, token, ["fetch", remoteUrl, baseBranch]);
    runGit(workspacePath, ["checkout", "-B", branch, "FETCH_HEAD"]);
    runGit(workspacePath, ["checkout", generatedCommit, "--", "."]);
    runGit(workspacePath, ["add", "."]);
    const status = runGit(workspacePath, ["status", "--porcelain"]);
    if (status !== "") {
      runGit(workspacePath, ["commit", "-m", "Prepare generated work for pull request"]);
    }
    const commit = runGit(workspacePath, ["rev-parse", "HEAD"]);
    pushWorkspaceRef(workspacePath, remoteUrl, branch, token, true);
    return { branch, commit };
  } finally {
    runGit(workspacePath, ["checkout", "-f", localBranch]);
    runGit(workspacePath, ["checkout", generatedCommit, "--", "."]);
  }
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
