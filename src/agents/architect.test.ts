import assert from "node:assert/strict";
import test from "node:test";
import { loadConfig } from "../config.js";
import { createLlmProvider } from "../llm/create-provider.js";
import type { LlmProvider } from "../llm/types.js";
import { architectureDocuments, parseArchitectureDocument, runArchitectAgent } from "./architect.js";

const input = {
  projectId: "project-1",
  projectName: "Hello Factory",
  projectDescription: "Build a Hello World web application displaying Hello Maigha AI Factory.",
  taskId: "task-1",
  taskTitle: "Write the greeting",
  taskDescription: "Show Hello Maigha AI Factory",
};

test("Architect Agent produces architecture documentation and acceptance criteria", async () => {
  const result = await runArchitectAgent(createLlmProvider(loadConfig({})), input);

  assert.equal(result.agentId, "architect");
  assert.equal(result.status, "succeeded");
  assert.equal(result.taskId, "task-1");
  assert.deepEqual(result.inputReferences, ["project:project-1", "task:task-1"]);
  assert.equal(result.architecture?.acceptanceCriteria.length, 2);
  assert.deepEqual(
    result.outputArtifacts.map((artifact) => artifact.name),
    ["architecture.md", "requirements.md", "acceptance-criteria.md"],
  );
  assert.equal(result.outputArtifacts[0]?.content.includes("## Acceptance criteria"), true);
  assert.equal(result.outputArtifacts[0]?.content.includes("Write the greeting"), true);
  assert.equal(result.outputArtifacts[1]?.content.includes("Hello Maigha AI Factory"), true);
  assert.equal(result.outputArtifacts[1]?.content.includes("Write the greeting"), true);
  assert.equal(result.outputArtifacts[2]?.content.startsWith("# Acceptance criteria"), true);
  assert.equal(result.outputArtifacts[2]?.content.includes("- "), true);
  assert.equal(result.modelUsage?.provider, "mock");
  assert.equal(result.errors.length, 0);
});

test("architectureDocuments writes the named architecture files", () => {
  const documents = architectureDocuments(input, {
    summary: "Summary",
    architecture: "Design",
    acceptanceCriteria: ["Displays Hello Maigha AI Factory"],
  });
  assert.deepEqual(
    documents.map((artifact) => artifact.name),
    ["architecture.md", "requirements.md", "acceptance-criteria.md"],
  );
  assert.equal(documents[2]?.content.includes("Displays Hello Maigha AI Factory"), true);
});

test("parseArchitectureDocument rejects output without acceptance criteria", () => {
  assert.throws(
    () => parseArchitectureDocument(JSON.stringify({ summary: "Summary", architecture: "Design", acceptanceCriteria: [] })),
    /acceptance criteria/,
  );
});

test("Architect Agent returns a failed result when the model output is unusable", async () => {
  const provider: LlmProvider = {
    id: "mock",
    model: "mock-model",
    async complete() {
      return {
        provider: "mock",
        model: "mock-model",
        text: "not architecture",
        usage: { inputTokens: 1, outputTokens: 1, totalTokens: 2, estimated: true },
      };
    },
  };

  const result = await runArchitectAgent(provider, input);
  assert.equal(result.status, "failed");
  assert.equal(result.architecture, null);
  assert.equal(result.errors[0]?.includes("architecture JSON"), true);
});
