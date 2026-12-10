import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

export interface StagingDeployResult {
  containerName: string;
  containerId: string;
  image: string;
  hostPort: number;
  running: boolean;
}

export function stagingContainerNameFor(taskId: string): string {
  if (!/^[A-Za-z0-9-]+$/.test(taskId)) {
    throw new Error("Task id cannot be used as a Docker container name.");
  }
  return `maigha-factory-staging-${taskId.toLowerCase()}`;
}

function commandOutput(error: unknown): string {
  if (typeof error !== "object" || error === null) {
    return error instanceof Error ? error.message : "Staging deployment failed.";
  }

  const stdout = "stdout" in error && typeof error.stdout === "string" ? error.stdout : "";
  const stderr = "stderr" in error && typeof error.stderr === "string" ? error.stderr : "";
  const message = error instanceof Error ? error.message : "Staging deployment failed.";
  return [stdout, stderr, message].filter((part) => part !== "").join("\n");
}

export async function removeStagingContainer(containerName: string): Promise<void> {
  try {
    await execFileAsync("docker", ["rm", "-f", containerName], {
      timeout: 30_000,
      windowsHide: true,
    });
  } catch {
    // The container may already be absent.
  }
}

async function imageExists(image: string): Promise<boolean> {
  try {
    await execFileAsync("docker", ["image", "inspect", image], {
      timeout: 30_000,
      windowsHide: true,
    });
    return true;
  } catch {
    return false;
  }
}

export async function startStagingContainer(
  taskId: string,
  hostPort: number,
  image: string,
): Promise<StagingDeployResult> {
  if (!(await imageExists(image))) {
    try {
      await execFileAsync("docker", ["pull", image], {
        timeout: 180_000,
        windowsHide: true,
      });
    } catch {
      throw new Error("Generated application image is missing.");
    }
  }
  if (!(await imageExists(image))) {
    throw new Error("Generated application image is missing.");
  }

  const containerName = stagingContainerNameFor(taskId);
  await removeStagingContainer(containerName);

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
        image,
      ],
      {
        timeout: 60_000,
        windowsHide: true,
      },
    );
    const inspected = await execFileAsync("docker", ["inspect", containerName, "--format", "{{.State.Running}}"], {
      timeout: 30_000,
      windowsHide: true,
    });

    return {
      containerName,
      containerId: started.stdout.trim(),
      image,
      hostPort,
      running: inspected.stdout.trim() === "true",
    };
  } catch (error: unknown) {
    await removeStagingContainer(containerName);
    throw new Error(commandOutput(error));
  }
}
