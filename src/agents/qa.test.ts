import assert from "node:assert/strict";
import test from "node:test";
import { loadConfig } from "../config.js";
import { createLlmProvider } from "../llm/create-provider.js";
import type { LlmProvider } from "../llm/types.js";
import { parseQaTestPlan, runQaAgent } from "./qa.js";

const input = {
  projectId: "project-1",
  taskId: "task-1",
  taskTitle: "Build a Hello World web application displaying Hello Maigha AI Factory.",
  taskDescription: "Build a Hello World web application displaying Hello Maigha AI Factory.",
  architectureRunId: "run-1",
  developerRunId: "run-2",
  architecture: {
    summary: "Architecture for the submitted task.",
    architecture: "A small web application.",
    acceptanceCriteria: ["The design covers the submitted requirement."],
  },
  files: [
    { name: "package.json", content: '{ "scripts": { "start": "node server.js" } }' },
    { name: "server.js", content: 'response.end("<h1>Hello Maigha AI Factory</h1>");' },
  ],
};

test("QA Agent produces a test plan for the generated application", async () => {
  const result = await runQaAgent(createLlmProvider(loadConfig({})), input);

  assert.equal(result.agentId, "qa");
  assert.equal(result.status, "succeeded");
  assert.equal(result.testPlan?.cases.length, 2);
  assert.equal(result.testPlan?.cases.some((item) => item.expected.includes("Hello Maigha AI Factory")), true);
  assert.equal(result.outputArtifacts.some((artifact) => artifact.name === "test-plan.md"), true);
  assert.equal(result.outputArtifacts.some((artifact) => artifact.name === "test-plan.json"), true);
  assert.equal(result.outputArtifacts.some((artifact) => artifact.content.includes("Hello Maigha AI Factory")), true);
  assert.deepEqual(result.inputReferences, [
    "project:project-1",
    "task:task-1",
    "architect-run:run-1",
    "developer-run:run-2",
  ]);
  assert.equal(result.modelUsage?.provider, "mock");
});

test("parseQaTestPlan rejects a plan without test cases", () => {
  assert.throws(
    () => parseQaTestPlan(JSON.stringify({ summary: "Check the greeting.", cases: [] })),
    /test cases/,
  );
});

test("QA Agent returns a failed result when the model output is unusable", async () => {
  const provider: LlmProvider = {
    id: "mock",
    model: "mock-model",
    async complete() {
      return {
        provider: "mock",
        model: "mock-model",
        text: "not a test plan",
        usage: { inputTokens: 1, outputTokens: 1, totalTokens: 2, estimated: true },
      };
    },
  };

  const result = await runQaAgent(provider, input);
  assert.equal(result.status, "failed");
  assert.equal(result.testPlan, null);
  assert.equal(result.errors[0]?.includes("test plan JSON"), true);
});
