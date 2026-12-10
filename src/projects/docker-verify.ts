import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

export interface DeploymentVerificationResult {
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

export async function verifyStagingDeployment(
  containerName: string,
  hostPort: number,
): Promise<DeploymentVerificationResult> {
  let running = false;

  try {
    const inspected = await execFileAsync("docker", ["inspect", containerName, "--format", "{{.State.Running}}"], {
      timeout: 30_000,
      windowsHide: true,
    });
    running = inspected.stdout.trim() === "true";
  } catch {
    throw new Error("Staging deployment container is missing.");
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
  let lastError = "Staging deployment did not respond.";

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
