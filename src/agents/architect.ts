import type { LlmProvider } from "../llm/types.js";
import { LlmError } from "../llm/types.js";

export const architectAgentId = "architect";

export interface ArchitectInput {
  projectId: string;
  projectName: string;
  projectDescription: string;
  taskId: string;
  taskTitle: string;
  taskDescription: string;
}

export interface ArchitectureDocument {
  summary: string;
  architecture: string;
  acceptanceCriteria: string[];
}

export interface AgentArtifact {
  name: string;
  content: string;
}

export interface AgentRunResult {
  taskId: string;
  agentId: string;
  status: "succeeded" | "failed";
  inputReferences: string[];
  outputArtifacts: AgentArtifact[];
  architecture: ArchitectureDocument | null;
  files?: AgentArtifact[];
  testPlan?: {
    summary: string;
    cases: Array<{ id: string; name: string; check: string; expected: string }>;
  } | null;
  testResults?: {
    passed: boolean;
    cases: Array<{ id: string; name: string; passed: boolean; actual: string }>;
  } | null;
  failureReport?: {
    summary: string;
    passed: boolean;
    defectCount: number;
    defects: Array<{ caseId: string; name: string; expected: string; actual: string; severity: "high" }>;
  } | null;
  repairCycle?: {
    passed: boolean;
    cyclesUsed: number;
    humanInterventionRequired: boolean;
    attempts: Array<{ cycle: number; passed: boolean; defectCount: number }>;
  } | null;
  dockerBuild?: {
    imageTag: string;
    imageId: string;
    logs: string;
  } | null;
  dockerStart?: {
    containerName: string;
    containerId: string;
    imageTag: string;
    hostPort: number;
    running: boolean;
  } | null;
  dockerComposeStart?: {
    projectName: string;
    containerName: string;
    containerId: string;
    hostPort: number;
    running: boolean;
    statusCode: number;
    body: string;
    greetingFound: boolean;
  } | null;
  dockerHealth?: {
    containerName: string;
    hostPort: number;
    running: boolean;
    statusCode: number;
    body: string;
    greetingFound: boolean;
    healthy: boolean;
  } | null;
  dockerLogs?: {
    containerName: string;
    imageTag: string;
    logs: string;
    startupFound: boolean;
  } | null;
  errors: string[];
  durationMs: number;
  modelUsage: { provider: string; model: string } | null;
}

function extractJson(text: string): string {
  const fenced = /```(?:json)?\s*([\s\S]*?)```/.exec(text);
  return (fenced?.[1] ?? text).trim();
}

export function parseArchitectureDocument(text: string): ArchitectureDocument {
  let parsed: unknown;
  try {
    parsed = JSON.parse(extractJson(text)) as unknown;
  } catch {
    throw new LlmError("llm_failed", "Architect output was not valid architecture JSON.");
  }

  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new LlmError("llm_failed", "Architect output was not an architecture document.");
  }

  const summary = (parsed as { summary?: unknown }).summary;
  const architecture = (parsed as { architecture?: unknown }).architecture;
  const acceptanceCriteria = (parsed as { acceptanceCriteria?: unknown }).acceptanceCriteria;

  if (typeof summary !== "string" || summary.trim() === "") {
    throw new LlmError("llm_failed", "Architect output is missing a summary.");
  }
  if (typeof architecture !== "string" || architecture.trim() === "") {
    throw new LlmError("llm_failed", "Architect output is missing architecture documentation.");
  }
  if (
    !Array.isArray(acceptanceCriteria) ||
    acceptanceCriteria.length === 0 ||
    acceptanceCriteria.some((item) => typeof item !== "string" || item.trim() === "")
  ) {
    throw new LlmError("llm_failed", "Architect output is missing acceptance criteria.");
  }

  return {
    summary: summary.trim(),
    architecture: architecture.trim(),
    acceptanceCriteria: acceptanceCriteria.map((item) => item.trim()),
  };
}

export function renderArchitectureMarkdown(document: ArchitectureDocument): string {
  const criteria = document.acceptanceCriteria.map((item) => `- ${item}`).join("\n");
  return [
    "# Architecture",
    "",
    "## Summary",
    "",
    document.summary,
    "",
    "## Design",
    "",
    document.architecture,
    "",
    "## Acceptance criteria",
    "",
    criteria,
    "",
  ].join("\n");
}

export function renderRequirementsMarkdown(input: ArchitectInput): string {
  return [
    "# Requirements",
    "",
    "## Project",
    "",
    input.projectName,
    "",
    "## Project description",
    "",
    input.projectDescription,
    "",
    "## Task",
    "",
    input.taskTitle,
    "",
    "## Requirement",
    "",
    input.taskDescription,
    "",
  ].join("\n");
}

export function renderAcceptanceCriteriaMarkdown(document: ArchitectureDocument): string {
  const criteria = document.acceptanceCriteria.map((item) => `- ${item}`).join("\n");
  return ["# Acceptance criteria", "", criteria, ""].join("\n");
}

export function architectureDocuments(input: ArchitectInput, document: ArchitectureDocument): AgentArtifact[] {
  return [
    { name: "architecture.md", content: renderArchitectureMarkdown(document) },
    { name: "requirements.md", content: renderRequirementsMarkdown(input) },
    { name: "acceptance-criteria.md", content: renderAcceptanceCriteriaMarkdown(document) },
  ];
}

export async function runArchitectAgent(
  provider: LlmProvider,
  input: ArchitectInput,
): Promise<AgentRunResult> {
  const started = Date.now();
  const inputReferences = [`project:${input.projectId}`, `task:${input.taskId}`];

  try {
    const completion = await provider.complete({
      messages: [
        {
          role: "system",
          content:
            "You are the Architect Agent for Maigha AI Agent Factory. Return JSON with summary, architecture, and acceptanceCriteria.",
        },
        {
          role: "user",
          content: [
            `Project: ${input.projectName}`,
            `Project description: ${input.projectDescription}`,
            `Task: ${input.taskTitle}`,
            `Task description: ${input.taskDescription}`,
          ].join("\n"),
        },
      ],
    });

    const architecture = parseArchitectureDocument(completion.text);
    return {
      taskId: input.taskId,
      agentId: architectAgentId,
      status: "succeeded",
      inputReferences,
      outputArtifacts: architectureDocuments(input, architecture),
      architecture,
      errors: [],
      durationMs: Date.now() - started,
      modelUsage: { provider: completion.provider, model: completion.model },
    };
  } catch (error: unknown) {
    if (error instanceof LlmError && (error.code === "llm_unavailable" || error.code === "llm_budget_exceeded")) {
      throw error;
    }
    const message = error instanceof Error ? error.message : "Architect Agent failed.";
    return {
      taskId: input.taskId,
      agentId: architectAgentId,
      status: "failed",
      inputReferences,
      outputArtifacts: [],
      architecture: null,
      errors: [message],
      durationMs: Date.now() - started,
      modelUsage: { provider: provider.id, model: provider.model },
    };
  }
}
