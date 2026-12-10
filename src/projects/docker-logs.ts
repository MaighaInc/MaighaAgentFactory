import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { containerNameFor } from "./docker-start.js";

const execFileAsync = promisify(execFile);

export interface DockerLogsResult {
  containerName: string;
  imageTag: string;
  logs: string;
  startupFound: boolean;
}

function commandOutput(error: unknown): string {
  if (typeof error !== "object" || error === null) {
    return error instanceof Error ? error.message : "Docker log capture failed.";
  }

  const stdout = "stdout" in error && typeof error.stdout === "string" ? error.stdout : "";
  const stderr = "stderr" in error && typeof error.stderr === "string" ? error.stderr : "";
  const message = error instanceof Error ? error.message : "Docker log capture failed.";
  return [stdout, stderr, message].filter((part) => part !== "").join("\n");
}

export async function captureContainerLogs(taskId: string, imageTag: string): Promise<DockerLogsResult> {
  const containerName = containerNameFor(taskId);

  try {
    await execFileAsync("docker", ["inspect", containerName, "--format", "{{.Id}}"], {
      timeout: 30_000,
      windowsHide: true,
    });
  } catch {
    throw new Error("Generated application container is missing.");
  }

  try {
    const captured = await execFileAsync("docker", ["logs", containerName], {
      timeout: 30_000,
      maxBuffer: 10 * 1024 * 1024,
      windowsHide: true,
    });
    const logs = `${captured.stdout}${captured.stderr}`.trim();
    return {
      containerName,
      imageTag,
      logs,
      startupFound: logs.includes("Hello Maigha AI Factory listening"),
    };
  } catch (error: unknown) {
    throw new Error(commandOutput(error));
  }
}
