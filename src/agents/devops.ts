import type { AgentArtifact, AgentRunResult, ArchitectureDocument } from "./architect.js";
import type { GeneratedFile } from "./developer.js";
import type { LlmProvider } from "../llm/types.js";
import { LlmError } from "../llm/types.js";

export const devopsAgentId = "devops";

export interface DevopsInput {
  projectId: string;
  taskId: string;
  taskTitle: string;
  taskDescription: string;
  developerRunId: string;
  architecture: ArchitectureDocument | null;
  files: AgentArtifact[];
}

function extractJson(text: string): string {
  const fenced = /```(?:json)?\s*([\s\S]*?)```/.exec(text);
  return (fenced?.[1] ?? text).trim();
}

function isSafePath(path: string): boolean {
  if (path === "" || path.startsWith("/") || path.startsWith("\\") || /^[A-Za-z]:/.test(path)) {
    return false;
  }

  const parts = path.split(/[\\/]/);
  return parts.every((part) => part !== "" && part !== "." && part !== "..");
}

export function parseDockerFiles(text: string): GeneratedFile[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(extractJson(text)) as unknown;
  } catch {
    throw new LlmError("llm_failed", "DevOps output was not valid file JSON.");
  }

  const files = typeof parsed === "object" && parsed !== null ? (parsed as { files?: unknown }).files : undefined;
  if (!Array.isArray(files) || files.length === 0) {
    throw new LlmError("llm_failed", "DevOps output is missing Docker files.");
  }

  const generated = files.map((item, index) => {
    if (typeof item !== "object" || item === null || Array.isArray(item)) {
      throw new LlmError("llm_failed", `Docker file ${index + 1} must be an object.`);
    }

    const path = (item as { path?: unknown }).path;
    const content = (item as { content?: unknown }).content;
    if (typeof path !== "string" || !isSafePath(path.trim())) {
      throw new LlmError("llm_failed", `Docker file ${index + 1} has an unsafe path.`);
    }
    if (typeof content !== "string" || content.trim() === "") {
      throw new LlmError("llm_failed", `Docker file ${index + 1} content is required.`);
    }

    return { path: path.trim(), content };
  });

  if (!generated.some((file) => file.path === "Dockerfile")) {
    throw new LlmError("llm_failed", "DevOps output must include Dockerfile.");
  }

  if (!generated.some((file) => file.path === "docker-compose.yml")) {
    generated.push({ path: "docker-compose.yml", content: generatedComposeFile() });
  }

  return generated;
}

export function generatedComposeFile(): string {
  return [
    "services:",
    "  app:",
    "    build: .",
    "    ports:",
    '      - "3802:3802"',
    "    environment:",
    '      PORT: "3802"',
    "    mem_limit: 256m",
    "    cpus: 0.5",
    "    pids_limit: 64",
    "",
  ].join("\n");
}

export async function runDevopsAgent(provider: LlmProvider, input: DevopsInput): Promise<AgentRunResult> {
  const started = Date.now();
  const inputReferences = [
    `project:${input.projectId}`,
    `task:${input.taskId}`,
    `developer-run:${input.developerRunId}`,
  ];

  try {
    const completion = await provider.complete({
      messages: [
        {
          role: "system",
          content:
            "You are the DevOps Agent for Maigha AI Agent Factory. Return JSON with files, each having path and content. Include Dockerfile and docker-compose.yml.",
        },
        {
          role: "user",
          content: [
            `Task: ${input.taskTitle}`,
            `Task description: ${input.taskDescription}`,
            "Generated files:",
            ...input.files.map((file) => `${file.name}\n${file.content}`),
          ].join("\n"),
        },
      ],
    });

    const files = parseDockerFiles(completion.text);
    const outputArtifacts: AgentArtifact[] = files.map((file) => ({
      name: file.path,
      content: file.content,
    }));

    return {
      taskId: input.taskId,
      agentId: devopsAgentId,
      status: "succeeded",
      inputReferences,
      outputArtifacts,
      architecture: input.architecture,
      files: outputArtifacts,
      errors: [],
      durationMs: Date.now() - started,
      modelUsage: { provider: completion.provider, model: completion.model },
    };
  } catch (error: unknown) {
    if (error instanceof LlmError && (error.code === "llm_unavailable" || error.code === "llm_budget_exceeded")) {
      throw error;
    }
    const message = error instanceof Error ? error.message : "DevOps Agent failed.";
    return {
      taskId: input.taskId,
      agentId: devopsAgentId,
      status: "failed",
      inputReferences,
      outputArtifacts: [],
      architecture: input.architecture,
      errors: [message],
      durationMs: Date.now() - started,
      modelUsage: { provider: provider.id, model: provider.model },
    };
  }
}
