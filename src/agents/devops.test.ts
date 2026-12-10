import assert from "node:assert/strict";
import test from "node:test";
import { loadConfig } from "../config.js";
import { createLlmProvider } from "../llm/create-provider.js";
import type { LlmProvider } from "../llm/types.js";
import { generatedComposeFile, parseDockerFiles, runDevopsAgent } from "./devops.js";

const input = {
  projectId: "project-1",
  taskId: "task-1",
  taskTitle: "Build a Hello World web application displaying Hello Maigha AI Factory.",
  taskDescription: "Build a Hello World web application displaying Hello Maigha AI Factory.",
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

test("DevOps Agent generates a Dockerfile for the generated application", async () => {
  const result = await runDevopsAgent(createLlmProvider(loadConfig({})), input);

  assert.equal(result.agentId, "devops");
  assert.equal(result.status, "succeeded");
  assert.equal(result.files?.some((file) => file.name === "Dockerfile"), true);
  assert.equal(result.files?.some((file) => file.content.includes("node server.js") || file.content.includes('CMD ["node", "server.js"]')), true);
  assert.equal(result.files?.some((file) => file.name === ".dockerignore"), true);
  assert.equal(result.files?.some((file) => file.name === "docker-compose.yml"), true);
  assert.equal(result.files?.some((file) => file.name === "docker-compose.yml" && file.content.includes("3802:3802")), true);
  assert.deepEqual(result.inputReferences, ["project:project-1", "task:task-1", "developer-run:run-2"]);
  assert.equal(result.modelUsage?.provider, "mock");
});

test("parseDockerFiles adds docker-compose.yml when the model omits it", () => {
  const files = parseDockerFiles(
    JSON.stringify({
      files: [
        { path: "Dockerfile", content: "FROM node:22-alpine\n" },
        { path: ".dockerignore", content: "node_modules\n" },
      ],
    }),
  );
  const compose = files.find((file) => file.path === "docker-compose.yml");
  assert.equal(compose?.content, generatedComposeFile());
  assert.equal(compose?.content.includes("mem_limit: 256m"), true);
  assert.equal(compose?.content.includes("pids_limit: 64"), true);
});

test("parseDockerFiles rejects output without a Dockerfile", () => {
  assert.throws(
    () => parseDockerFiles(JSON.stringify({ files: [{ path: ".dockerignore", content: "node_modules\n" }] })),
    /Dockerfile/,
  );
});

test("parseDockerFiles rejects an unsafe path", () => {
  assert.throws(
    () =>
      parseDockerFiles(
        JSON.stringify({
          files: [
            { path: "Dockerfile", content: "FROM node:22-alpine\n" },
            { path: "../secret.txt", content: "no" },
          ],
        }),
      ),
    /unsafe path/,
  );
});

test("DevOps Agent returns a failed result when the model output is unusable", async () => {
  const provider: LlmProvider = {
    id: "mock",
    model: "mock-model",
    async complete() {
      return {
        provider: "mock",
        model: "mock-model",
        text: "not docker files",
        usage: { inputTokens: 1, outputTokens: 1, totalTokens: 2, estimated: true },
      };
    },
  };

  const result = await runDevopsAgent(provider, input);
  assert.equal(result.status, "failed");
  assert.equal(result.errors[0]?.includes("file JSON"), true);
});
