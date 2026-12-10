import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";

export interface WorkspaceRunResult {
  port: number;
  statusCode: number;
  body: string;
  greetingFound: boolean;
  stopped: boolean;
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function stopProcess(child: ReturnType<typeof spawn>): Promise<void> {
  if (child.exitCode !== null || child.killed) {
    return;
  }

  child.kill();
  await Promise.race([
    new Promise<void>((resolve) => {
      child.once("exit", () => resolve());
    }),
    wait(2000).then(() => {
      if (child.exitCode === null) {
        child.kill("SIGKILL");
      }
    }),
  ]);
}

export async function runWorkspaceApplication(
  workspacePath: string,
  port: number,
): Promise<WorkspaceRunResult> {
  const serverPath = join(workspacePath, "server.js");
  if (!existsSync(serverPath)) {
    throw new Error("Generated application is missing server.js.");
  }

  const child = spawn(process.execPath, ["server.js"], {
    cwd: workspacePath,
    env: { ...process.env, PORT: String(port) },
    stdio: ["ignore", "pipe", "pipe"],
    windowsHide: true,
  });

  try {
    const deadline = Date.now() + 8000;
    let lastError = "Generated application did not respond.";

    while (Date.now() < deadline) {
      if (child.exitCode !== null) {
        throw new Error("Generated application exited before responding.");
      }

      try {
        const response = await fetch(`http://127.0.0.1:${port}/`);
        const body = await response.text();
        return {
          port,
          statusCode: response.status,
          body,
          greetingFound: body.includes("Hello Maigha AI Factory"),
          stopped: true,
        };
      } catch (error: unknown) {
        lastError = error instanceof Error ? error.message : lastError;
        await wait(150);
      }
    }

    throw new Error(lastError);
  } finally {
    await stopProcess(child);
  }
}
