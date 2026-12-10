import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { composeContainerNameFor } from "./docker-compose-start.js";
import { containerNameFor } from "./docker-start.js";

const execFileAsync = promisify(execFile);

export interface DockerHealthResult {
  containerName: string;
  hostPort: number;
  running: boolean;
  statusCode: number;
  body: string;
  greetingFound: boolean;
  healthy: boolean;
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function resolveContainerName(taskId: string, containerName?: string): Promise<string> {
  if (containerName) {
    containerNameFor(taskId);
    return containerName;
  }

  const cliName = containerNameFor(taskId);
  try {
    await execFileAsync("docker", ["inspect", cliName, "--format", "{{.Id}}"], {
      timeout: 30_000,
      windowsHide: true,
    });
    return cliName;
  } catch {
    return composeContainerNameFor(taskId);
  }
}

export async function verifyContainerHealth(
  taskId: string,
  hostPort: number,
  containerName?: string,
): Promise<DockerHealthResult> {
  const resolvedName = await resolveContainerName(taskId, containerName);
  const containerNameForHealth = resolvedName;
  let running = false;

  try {
    const inspected = await execFileAsync(
      "docker",
      ["inspect", containerNameForHealth, "--format", "{{.State.Running}}"],
      {
        timeout: 30_000,
        windowsHide: true,
      },
    );
    running = inspected.stdout.trim() === "true";
  } catch {
    throw new Error("Generated application container is missing.");
  }

  if (!running) {
    return {
      containerName: containerNameForHealth,
      hostPort,
      running: false,
      statusCode: 0,
      body: "",
      greetingFound: false,
      healthy: false,
    };
  }

  const deadline = Date.now() + 8000;
  let lastError = "Generated application container did not respond.";

  while (Date.now() < deadline) {
    try {
      const response = await fetch(`http://127.0.0.1:${hostPort}/`);
      const body = await response.text();
      const greetingFound = body.includes("Hello Maigha AI Factory");
      return {
        containerName: containerNameForHealth,
        hostPort,
        running: true,
        statusCode: response.status,
        body,
        greetingFound,
        healthy: response.status === 200 && greetingFound,
      };
    } catch (error: unknown) {
      lastError = error instanceof Error ? error.message : lastError;
      await wait(150);
    }
  }

  return {
    containerName: containerNameForHealth,
    hostPort,
    running: true,
    statusCode: 0,
    body: lastError,
    greetingFound: false,
    healthy: false,
  };
}
