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
