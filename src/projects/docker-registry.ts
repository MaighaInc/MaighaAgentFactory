import { execFile, spawn } from "node:child_process";
import { promisify } from "node:util";
import { imageTagFor } from "./docker-build.js";

const execFileAsync = promisify(execFile);
const pushTimeoutMs = 180_000;

export interface DockerRegistryPushResult {
  registry: string;
  sourceImage: string;
  registryImage: string;
  imageId: string;
  digest: string;
  logs: string;
}

export function registryImageFor(registry: string, taskId: string): string {
  const sourceImage = imageTagFor(taskId);
  return `${registry}/${sourceImage}`;
}

function commandOutput(error: unknown): string {
  if (typeof error !== "object" || error === null) {
    return error instanceof Error ? error.message : "Docker registry push failed.";
  }

  const stdout = "stdout" in error && typeof error.stdout === "string" ? error.stdout : "";
  const stderr = "stderr" in error && typeof error.stderr === "string" ? error.stderr : "";
  const message = error instanceof Error ? error.message : "Docker registry push failed.";
  return [stdout, stderr, message].filter((part) => part !== "").join("\n");
}

function redact(text: string, secret: string): string {
  return secret === "" ? text : text.split(secret).join("[redacted]");
}

async function loginRegistry(registry: string, username: string, password: string): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    const child = spawn(
      "docker",
      ["login", registry, "--username", username, "--password-stdin"],
      { windowsHide: true, stdio: ["pipe", "pipe", "pipe"] },
    );
    let output = "";
    child.stdout.on("data", (chunk: Buffer) => {
      output += chunk.toString("utf8");
    });
    child.stderr.on("data", (chunk: Buffer) => {
      output += chunk.toString("utf8");
    });
    child.on("error", (error) => {
      reject(error);
    });
    child.on("close", (code) => {
      if (code === 0) {
        resolve();
        return;
      }
      reject(new Error(redact(output.trim() === "" ? "Docker registry login failed." : output.trim(), password)));
    });
    child.stdin.end(password);
  });
}

export async function pushWorkspaceImage(
  taskId: string,
  registry: string,
  username: string,
  password: string,
): Promise<DockerRegistryPushResult> {
  const sourceImage = imageTagFor(taskId);
  const registryImage = registryImageFor(registry, taskId);

  try {
    await execFileAsync("docker", ["image", "inspect", sourceImage], {
      timeout: 30_000,
      windowsHide: true,
    });
  } catch {
    throw new Error("Generated application image is missing.");
  }

  try {
    if (username !== "" && password !== "") {
      await loginRegistry(registry, username, password);
    }

    await execFileAsync("docker", ["tag", sourceImage, registryImage], {
      timeout: 30_000,
      windowsHide: true,
    });
    const pushed = await execFileAsync("docker", ["push", registryImage], {
      timeout: pushTimeoutMs,
      maxBuffer: 10 * 1024 * 1024,
      windowsHide: true,
    });
    const inspected = await execFileAsync(
      "docker",
      ["image", "inspect", registryImage, "--format", "{{.Id}}"],
      { timeout: 30_000, windowsHide: true },
    );
    const digests = await execFileAsync(
      "docker",
      ["image", "inspect", registryImage, "--format", "{{json .RepoDigests}}"],
      { timeout: 30_000, windowsHide: true },
    );
    let digest = "";
    try {
      const parsed = JSON.parse(digests.stdout.trim()) as unknown;
      if (Array.isArray(parsed)) {
        const match = parsed.find((item) => typeof item === "string" && item.startsWith(`${registryImage.split(":")[0]}@`));
        digest = typeof match === "string" ? match : typeof parsed[0] === "string" ? parsed[0] : "";
      }
    } catch {
      digest = "";
    }

    return {
      registry,
      sourceImage,
      registryImage,
      imageId: inspected.stdout.trim(),
      digest,
      logs: redact(`${pushed.stdout}${pushed.stderr}`.trim(), password),
    };
  } catch (error: unknown) {
    throw new Error(redact(commandOutput(error), password));
  }
}
