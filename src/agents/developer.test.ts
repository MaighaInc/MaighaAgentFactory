import assert from "node:assert/strict";
import test from "node:test";
import { loadConfig } from "../config.js";
import { createLlmProvider } from "../llm/create-provider.js";
import { parseGeneratedFiles, runDeveloperAgent } from "./developer.js";

const input = {
  projectId: "project-1",
  taskId: "task-1",
  taskTitle: "Build a Hello World web application displaying Hello Maigha AI Factory.",
  taskDescription: "Build a Hello World web application displaying Hello Maigha AI Factory.",
  architectureRunId: "run-1",
  architecture: {
    summary: "Architecture for the submitted task.",
    architecture: "A small web application.",
    acceptanceCriteria: ["The design covers the submitted requirement."],
  },
  architectureMarkdown: "# Architecture\n\nDisplay Hello Maigha AI Factory.\n",
};

test("Developer Agent generates source files and package configuration", async () => {
  const result = await runDeveloperAgent(createLlmProvider(loadConfig({})), input);

  assert.equal(result.agentId, "developer");
  assert.equal(result.status, "succeeded");
  assert.equal(result.files?.some((file) => file.name === "package.json"), true);
  assert.equal(result.files?.some((file) => file.content.includes("Hello Maigha AI Factory")), true);
  assert.deepEqual(result.inputReferences, [
    "project:project-1",
    "task:task-1",
    "architect-run:run-1",
  ]);
  assert.equal(result.modelUsage?.provider, "mock");
});

test("parseGeneratedFiles rejects an unsafe path", () => {
  assert.throws(
    () =>
      parseGeneratedFiles(
        JSON.stringify({
          files: [
            { path: "package.json", content: "{}" },
            { path: "../secret.txt", content: "no" },
          ],
        }),
      ),
    /unsafe path/,
  );
});
