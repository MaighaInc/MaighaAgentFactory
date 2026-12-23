import type { AgentArtifact, AgentRunResult, ArchitectureDocument } from "./architect.js";
import type { LlmProvider } from "../llm/types.js";
import { LlmError } from "../llm/types.js";

export const qaAgentId = "qa";

export interface QaInput {
  projectId: string;
  taskId: string;
  taskTitle: string;
  taskDescription: string;
  architectureRunId: string;
  developerRunId: string;
  architecture: ArchitectureDocument;
  files: AgentArtifact[];
}

export interface QaTestCase {
  id: string;
  name: string;
  check: string;
  expected: string;
}

export interface QaTestPlan {
  summary: string;
  cases: QaTestCase[];
}

function extractJson(text: string): string {
  const fenced = /```(?:json)?\s*([\s\S]*?)```/.exec(text);
  return (fenced?.[1] ?? text).trim();
}

function requiredText(value: unknown, message: string): string {
  if (typeof value !== "string" || value.trim() === "") {
    throw new LlmError("llm_failed", message);
  }
  return value.trim();
}

export function parseQaTestPlan(text: string): QaTestPlan {
  let parsed: unknown;
  try {
    parsed = JSON.parse(extractJson(text)) as unknown;
  } catch {
    throw new LlmError("llm_failed", "QA output was not valid test plan JSON.");
  }

  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new LlmError("llm_failed", "QA output was not a test plan.");
  }

  const summary = requiredText((parsed as { summary?: unknown }).summary, "QA output is missing a summary.");
  const cases = (parsed as { cases?: unknown }).cases;
  if (!Array.isArray(cases) || cases.length === 0) {
    throw new LlmError("llm_failed", "QA output is missing test cases.");
  }

  return {
    summary,
    cases: cases.map((item, index) => {
      if (typeof item !== "object" || item === null || Array.isArray(item)) {
        throw new LlmError("llm_failed", `Test case ${index + 1} must be an object.`);
      }

      return {
        id: requiredText((item as { id?: unknown }).id, `Test case ${index + 1} is missing an id.`),
        name: requiredText((item as { name?: unknown }).name, `Test case ${index + 1} is missing a name.`),
        check: requiredText((item as { check?: unknown }).check, `Test case ${index + 1} is missing a check.`),
        expected: requiredText(
          (item as { expected?: unknown }).expected,
          `Test case ${index + 1} is missing an expected result.`,
        ),
      };
    }),
  };
}

export function renderQaTestPlanMarkdown(plan: QaTestPlan): string {
  const cases = plan.cases.flatMap((item) => [
    `### ${item.id}: ${item.name}`,
    "",
    `- Check: ${item.check}`,
    `- Expected: ${item.expected}`,
    "",
  ]);

  return ["# Test plan", "", "## Summary", "", plan.summary, "", "## Cases", "", ...cases].join("\n");
}

export async function runQaAgent(provider: LlmProvider, input: QaInput): Promise<AgentRunResult> {
  const started = Date.now();
  const inputReferences = [
    `project:${input.projectId}`,
    `task:${input.taskId}`,
    `architect-run:${input.architectureRunId}`,
    `developer-run:${input.developerRunId}`,
  ];

  try {
    const completion = await provider.complete({
      messages: [
        {
          role: "system",
          content:
            "You are the QA Agent for Maigha AI Agent Factory. Return JSON with summary and cases. Each case has id, name, check, and expected.",
        },
        {
          role: "user",
          content: [
            `Task: ${input.taskTitle}`,
            `Task description: ${input.taskDescription}`,
            `Summary: ${input.architecture.summary}`,
            `Design: ${input.architecture.architecture}`,
            `Acceptance criteria: ${input.architecture.acceptanceCriteria.join("; ")}`,
            "Generated files:",
            ...input.files.map((file) => `${file.name}\n${file.content}`),
          ].join("\n"),
        },
      ],
    });

    const testPlan = parseQaTestPlan(completion.text);
    return {
      taskId: input.taskId,
      agentId: qaAgentId,
      status: "succeeded",
      inputReferences,
      outputArtifacts: [
        { name: "test-plan.json", content: JSON.stringify(testPlan, null, 2) },
        { name: "test-plan.md", content: renderQaTestPlanMarkdown(testPlan) },
      ],
      architecture: input.architecture,
      testPlan,
      errors: [],
      durationMs: Date.now() - started,
      modelUsage: { provider: completion.provider, model: completion.model },
    };
  } catch (error: unknown) {
    if (error instanceof LlmError && (error.code === "llm_unavailable" || error.code === "llm_budget_exceeded")) {
      throw error;
    }
    const message = error instanceof Error ? error.message : "QA Agent failed.";
    return {
      taskId: input.taskId,
      agentId: qaAgentId,
      status: "failed",
      inputReferences,
      outputArtifacts: [],
      architecture: input.architecture,
      testPlan: null,
      errors: [message],
      durationMs: Date.now() - started,
      modelUsage: { provider: provider.id, model: provider.model },
    };
  }
}
