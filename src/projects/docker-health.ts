import { execFile } from "node:child_process";
import { promisify } from "node:util";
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

export async function verifyContainerHealth(taskId: string, hostPort: number): Promise<DockerHealthResult> {
  const containerName = containerNameFor(taskId);
  let running = false;

  try {
    const inspected = await execFileAsync(
      "docker",
      ["inspect", containerName, "--format", "{{.State.Running}}"],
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
      containerName,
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
        containerName,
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
    containerName,
    hostPort,
    running: true,
    statusCode: 0,
    body: lastError,
    greetingFound: false,
    healthy: false,
  };
}
