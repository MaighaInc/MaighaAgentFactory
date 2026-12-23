import type { AgentArtifact, AgentRunResult, ArchitectureDocument } from "./architect.js";
import type { QaFailureReport } from "./qa-report.js";
import type { LlmProvider } from "../llm/types.js";
import { LlmError } from "../llm/types.js";

export const developerAgentId = "developer";

export interface DeveloperInput {
  projectId: string;
  taskId: string;
  taskTitle: string;
  taskDescription: string;
  architectureRunId: string;
  architecture: ArchitectureDocument;
  architectureMarkdown: string;
}

export interface DeveloperRepairInput extends DeveloperInput {
  failureReportRunId: string;
  failureReport: QaFailureReport;
  currentFiles: AgentArtifact[];
}

export interface GeneratedFile {
  path: string;
  content: string;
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

export function parseGeneratedFiles(text: string): GeneratedFile[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(extractJson(text)) as unknown;
  } catch {
    throw new LlmError("llm_failed", "Developer output was not valid file JSON.");
  }

  const files = typeof parsed === "object" && parsed !== null ? (parsed as { files?: unknown }).files : undefined;
  if (!Array.isArray(files) || files.length === 0) {
    throw new LlmError("llm_failed", "Developer output is missing generated files.");
  }

  const generated = files.map((item, index) => {
    if (typeof item !== "object" || item === null || Array.isArray(item)) {
      throw new LlmError("llm_failed", `Generated file ${index + 1} must be an object.`);
    }

    const path = (item as { path?: unknown }).path;
    const content = (item as { content?: unknown }).content;
    if (typeof path !== "string" || !isSafePath(path.trim())) {
      throw new LlmError("llm_failed", `Generated file ${index + 1} has an unsafe path.`);
    }
    if (typeof content !== "string" || content.trim() === "") {
      throw new LlmError("llm_failed", `Generated file ${index + 1} content is required.`);
    }

    return { path: path.trim(), content };
  });

  if (!generated.some((file) => file.path === "package.json")) {
    throw new LlmError("llm_failed", "Developer output must include package.json.");
  }

  return generated;
}

async function generateDeveloperFiles(
  provider: LlmProvider,
  input: DeveloperInput,
  inputReferences: string[],
  userContent: string,
): Promise<AgentRunResult> {
  const started = Date.now();

  try {
    const completion = await provider.complete({
      messages: [
        {
          role: "system",
          content:
            "You are the Developer Agent for Maigha AI Agent Factory. Return JSON with files, each having path and content. Include package.json.",
        },
        {
          role: "user",
          content: userContent,
        },
      ],
    });

    const files = parseGeneratedFiles(completion.text);
    const outputArtifacts: AgentArtifact[] = files.map((file) => ({
      name: file.path,
      content: file.content,
    }));

    return {
      taskId: input.taskId,
      agentId: developerAgentId,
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
    const message = error instanceof Error ? error.message : "Developer Agent failed.";
    return {
      taskId: input.taskId,
      agentId: developerAgentId,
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

function architecturePrompt(input: DeveloperInput): string[] {
  return [
    `Task: ${input.taskTitle}`,
    `Task description: ${input.taskDescription}`,
    "Architecture:",
    input.architectureMarkdown,
    `Summary: ${input.architecture.summary}`,
    `Design: ${input.architecture.architecture}`,
    `Acceptance criteria: ${input.architecture.acceptanceCriteria.join("; ")}`,
  ];
}

export async function runDeveloperAgent(
  provider: LlmProvider,
  input: DeveloperInput,
): Promise<AgentRunResult> {
  return generateDeveloperFiles(
    provider,
    input,
    [`project:${input.projectId}`, `task:${input.taskId}`, `architect-run:${input.architectureRunId}`],
    architecturePrompt(input).join("\n"),
  );
}

export async function runDeveloperRepair(
  provider: LlmProvider,
  input: DeveloperRepairInput,
): Promise<AgentRunResult> {
  const defects = input.failureReport.defects
    .map(
      (defect) =>
        `${defect.caseId}: ${defect.name}. Expected: ${defect.expected}. Actual: ${defect.actual}. Severity: ${defect.severity}.`,
    )
    .join("\n");

  return generateDeveloperFiles(
    provider,
    input,
    [
      `project:${input.projectId}`,
      `task:${input.taskId}`,
      `architect-run:${input.architectureRunId}`,
      `qa-report-run:${input.failureReportRunId}`,
    ],
    [
      ...architecturePrompt(input),
      "Repair the generated application for these QA defects:",
      input.failureReport.summary,
      defects,
      "Current files:",
      ...input.currentFiles.map((file) => `${file.name}\n${file.content}`),
    ].join("\n"),
  );
}
