import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);
const buildTimeoutMs = 180_000;

export interface DockerBuildResult {
  imageTag: string;
  imageId: string;
  logs: string;
}

export function imageTagFor(taskId: string): string {
  if (!/^[A-Za-z0-9-]+$/.test(taskId)) {
    throw new Error("Task id cannot be used as a Docker image tag.");
  }
  return `maigha-factory-${taskId.toLowerCase()}:latest`;
}

function commandOutput(error: unknown): string {
  if (typeof error !== "object" || error === null) {
    return error instanceof Error ? error.message : "Docker build failed.";
  }

  const stdout = "stdout" in error && typeof error.stdout === "string" ? error.stdout : "";
  const stderr = "stderr" in error && typeof error.stderr === "string" ? error.stderr : "";
  const message = error instanceof Error ? error.message : "Docker build failed.";
  return [stdout, stderr, message].filter((part) => part !== "").join("\n");
}

export async function buildWorkspaceImage(workspacePath: string, taskId: string): Promise<DockerBuildResult> {
  if (!existsSync(join(workspacePath, "Dockerfile"))) {
    throw new Error("Generated workspace is missing Dockerfile.");
  }

  const imageTag = imageTagFor(taskId);
  try {
    const built = await execFileAsync("docker", ["build", "-t", imageTag, workspacePath], {
      timeout: buildTimeoutMs,
      maxBuffer: 10 * 1024 * 1024,
      windowsHide: true,
    });
    const inspected = await execFileAsync("docker", ["image", "inspect", imageTag, "--format", "{{.Id}}"], {
      timeout: 30_000,
      windowsHide: true,
    });

    return {
      imageTag,
      imageId: inspected.stdout.trim(),
      logs: `${built.stdout}${built.stderr}`.trim(),
    };
  } catch (error: unknown) {
    throw new Error(commandOutput(error));
  }
}

export async function removeWorkspaceImage(imageTag: string): Promise<void> {
  try {
    await execFileAsync("docker", ["image", "rm", "-f", imageTag], {
      timeout: 30_000,
      windowsHide: true,
    });
  } catch {
    // The image may already be absent after a failed build.
  }
}
