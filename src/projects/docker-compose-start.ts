import { execFile } from "node:child_process";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

export interface DockerComposeStartResult {
  projectName: string;
  containerName: string;
  containerId: string;
  hostPort: number;
  running: boolean;
  statusCode: number;
  body: string;
  greetingFound: boolean;
}

export function composeProjectNameFor(taskId: string): string {
  if (!/^[A-Za-z0-9-]+$/.test(taskId)) {
    throw new Error("Task id cannot be used as a Docker Compose project name.");
  }
  return `maigha-compose-${taskId.toLowerCase()}`;
}

export function composeContainerNameFor(taskId: string): string {
  if (!/^[A-Za-z0-9-]+$/.test(taskId)) {
    throw new Error("Task id cannot be used as a Docker container name.");
  }
  return `maigha-compose-${taskId.toLowerCase()}`;
}

function commandOutput(error: unknown): string {
  if (typeof error !== "object" || error === null) {
    return error instanceof Error ? error.message : "Docker Compose start failed.";
  }

  const stdout = "stdout" in error && typeof error.stdout === "string" ? error.stdout : "";
  const stderr = "stderr" in error && typeof error.stderr === "string" ? error.stderr : "";
  const message = error instanceof Error ? error.message : "Docker Compose start failed.";
  return [stdout, stderr, message].filter((part) => part !== "").join("\n");
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export async function stopWorkspaceCompose(taskId: string, workspacePath: string): Promise<void> {
  const projectName = composeProjectNameFor(taskId);
  const containerName = composeContainerNameFor(taskId);
  try {
    await execFileAsync("docker", ["compose", "-p", projectName, "down", "--remove-orphans"], {
      cwd: workspacePath,
      timeout: 60_000,
      windowsHide: true,
    });
  } catch {
    // The Compose project may already be absent.
  }
  try {
    await execFileAsync("docker", ["rm", "-f", containerName], {
      timeout: 30_000,
      windowsHide: true,
    });
  } catch {
    // The container may already be absent.
  }
  try {
    await execFileAsync("docker", ["network", "rm", `${projectName}_default`], {
      timeout: 30_000,
      windowsHide: true,
    });
  } catch {
    // The Compose network may already be absent or still in use.
  }
}

export async function removeWorkspaceComposeNetwork(taskId: string): Promise<void> {
  try {
    await execFileAsync("docker", ["network", "rm", `${composeProjectNameFor(taskId)}_default`], {
      timeout: 30_000,
      windowsHide: true,
    });
  } catch {
    // The Compose network may already be absent or still in use.
  }
}

async function readGreeting(hostPort: number): Promise<{ statusCode: number; body: string; greetingFound: boolean }> {
  const deadline = Date.now() + 8000;
  let lastError = "Generated application container did not respond.";

  while (Date.now() < deadline) {
    try {
      const response = await fetch(`http://127.0.0.1:${hostPort}/`);
      const body = await response.text();
      return {
        statusCode: response.status,
        body,
        greetingFound: body.includes("Hello Maigha AI Factory"),
      };
    } catch (error: unknown) {
      lastError = error instanceof Error ? error.message : lastError;
      await wait(150);
    }
  }

  throw new Error(lastError);
}

export async function startWorkspaceCompose(
  workspacePath: string,
  taskId: string,
  hostPort: number,
): Promise<DockerComposeStartResult> {
  if (!existsSync(join(workspacePath, "docker-compose.yml"))) {
    throw new Error("Generated workspace is missing docker-compose.yml.");
  }
  if (!existsSync(join(workspacePath, "Dockerfile"))) {
    throw new Error("Generated workspace is missing Dockerfile.");
  }

  const projectName = composeProjectNameFor(taskId);
  const containerName = composeContainerNameFor(taskId);
  const runtimeFile = join(workspacePath, ".maigha-compose-runtime.yml");
  const generated = readFileSync(join(workspacePath, "docker-compose.yml"), "utf8");
  let runtime = generated
    .split(/\r?\n/)
    .map((line) => {
      if (/^\s*-\s*["']?(?:127\.0\.0\.1:)?\d+:\d+["']?\s*$/.test(line)) {
        const indent = line.match(/^\s*/)?.[0] ?? "      ";
        return `${indent}- "127.0.0.1:${hostPort}:3802"`;
      }
      return line;
    })
    .join("\n");
  if (!runtime.includes("container_name:")) {
    runtime = runtime.replace(/^(\s*)app:\s*$/m, `$1app:\n$1  container_name: ${containerName}`);
  }
  writeFileSync(runtimeFile, runtime.endsWith("\n") ? runtime : `${runtime}\n`);

  await stopWorkspaceCompose(taskId, workspacePath);

  try {
    await execFileAsync(
      "docker",
      ["compose", "-p", projectName, "-f", ".maigha-compose-runtime.yml", "--project-directory", ".", "up", "-d", "--build"],
      {
        cwd: workspacePath,
        env: { ...process.env, BUILDX_BAKE_ENTITLEMENTS_FS: "0" },
        timeout: 180_000,
        maxBuffer: 10 * 1024 * 1024,
        windowsHide: true,
      },
    );

    const inspected = await execFileAsync(
      "docker",
      ["inspect", containerName, "--format", "{{.Id}} {{.State.Running}} {{json .HostConfig.PortBindings}}"],
      {
        timeout: 30_000,
        windowsHide: true,
      },
    );
    const [containerId, runningText] = inspected.stdout.trim().split(" ");
    const greeting = await readGreeting(hostPort);

    return {
      projectName,
      containerName,
      containerId: containerId ?? "",
      hostPort,
      running: runningText === "true",
      statusCode: greeting.statusCode,
      body: greeting.body,
      greetingFound: greeting.greetingFound,
    };
  } catch (error: unknown) {
    await stopWorkspaceCompose(taskId, workspacePath);
    throw new Error(commandOutput(error));
  } finally {
    rmSync(runtimeFile, { force: true });
  }
}
