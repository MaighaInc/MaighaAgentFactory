import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { imageTagFor } from "./docker-build.js";

const execFileAsync = promisify(execFile);

export interface DockerStartResult {
  containerName: string;
  containerId: string;
  imageTag: string;
  hostPort: number;
  running: boolean;
}

export function containerNameFor(taskId: string): string {
  if (!/^[A-Za-z0-9-]+$/.test(taskId)) {
    throw new Error("Task id cannot be used as a Docker container name.");
  }
  return `maigha-factory-${taskId.toLowerCase()}`;
}

function commandOutput(error: unknown): string {
  if (typeof error !== "object" || error === null) {
    return error instanceof Error ? error.message : "Docker start failed.";
  }

  const stdout = "stdout" in error && typeof error.stdout === "string" ? error.stdout : "";
  const stderr = "stderr" in error && typeof error.stderr === "string" ? error.stderr : "";
  const message = error instanceof Error ? error.message : "Docker start failed.";
  return [stdout, stderr, message].filter((part) => part !== "").join("\n");
}

export async function removeWorkspaceContainer(containerName: string): Promise<void> {
  try {
    await execFileAsync("docker", ["rm", "-f", containerName], {
      timeout: 30_000,
      windowsHide: true,
    });
  } catch {
    // The container may already be absent.
  }
}

export async function startWorkspaceContainer(taskId: string, hostPort: number): Promise<DockerStartResult> {
  const imageTag = imageTagFor(taskId);
  const containerName = containerNameFor(taskId);

  try {
    await execFileAsync("docker", ["image", "inspect", imageTag], {
      timeout: 30_000,
      windowsHide: true,
    });
  } catch {
    throw new Error("Generated application image is missing.");
  }

  await removeWorkspaceContainer(containerName);

  try {
    const started = await execFileAsync(
      "docker",
      [
        "run",
        "-d",
        "--name",
        containerName,
        "--memory",
        "256m",
        "--cpus",
        "0.5",
        "--pids-limit",
        "64",
        "-p",
        `127.0.0.1:${hostPort}:3802`,
        imageTag,
      ],
      {
        timeout: 60_000,
        windowsHide: true,
      },
    );
    const inspected = await execFileAsync(
      "docker",
      ["inspect", containerName, "--format", "{{.State.Running}}"],
      {
        timeout: 30_000,
        windowsHide: true,
      },
    );

    return {
      containerName,
      containerId: started.stdout.trim(),
      imageTag,
      hostPort,
      running: inspected.stdout.trim() === "true",
    };
  } catch (error: unknown) {
    await removeWorkspaceContainer(containerName);
    throw new Error(commandOutput(error));
  }
}
