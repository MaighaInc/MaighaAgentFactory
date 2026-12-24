import assert from "node:assert/strict";
import { createServer } from "node:http";
import test from "node:test";
import type { AddressInfo } from "node:net";
import { loadConfig } from "../config.js";
import { createLlmProvider, describeLlmStatus } from "./create-provider.js";
import { createOpenAiCompatibleProvider } from "./openai-compatible-provider.js";
import { LlmError } from "./types.js";
import { parseCompletionRequest } from "./validation.js";

test("mock provider returns a deterministic completion", async () => {
  const provider = createLlmProvider(loadConfig({}));
  const result = await provider.complete({
    messages: [{ role: "user", content: "Design Hello Factory" }],
  });

  assert.equal(result.provider, "mock");
  assert.equal(result.model, "mock-model");
  assert.equal(result.text, "Mock completion for: Design Hello Factory");
});

test("LLM status omits the API key and reports readiness", () => {
  const missingKey = describeLlmStatus(loadConfig({ LLM_PROVIDER: "openai-compatible" }));
  assert.equal(missingKey.ready, false);
  assert.equal(missingKey.apiKeyConfigured, false);
  assert.equal(missingKey.costBudgetUsd, 10);
  assert.equal(JSON.stringify(missingKey).includes("test-key"), false);

  const configured = describeLlmStatus(
    loadConfig({
      LLM_PROVIDER: "openai-compatible",
      LLM_API_KEY: "test-key",
      LLM_MODEL: "factory-model",
    }),
  );
  assert.equal(configured.ready, true);
  assert.equal(configured.apiKeyConfigured, true);
  assert.equal(configured.model, "factory-model");
  assert.equal(JSON.stringify(configured).includes("test-key"), false);
});

test("parseCompletionRequest rejects an empty message list", () => {
  assert.throws(() => parseCompletionRequest({ messages: [] }), LlmError);
});

test("openai-compatible provider sends the configured model and authorization header", async () => {
  const received: { authorization: string; body: string } = { authorization: "", body: "" };
  const server = createServer((request, response) => {
    const chunks: Buffer[] = [];
    request.on("data", (chunk: Buffer) => {
      chunks.push(chunk);
    });
    request.on("end", () => {
      received.authorization = request.headers.authorization ?? "";
      received.body = Buffer.concat(chunks).toString("utf8");
      response.writeHead(200, { "content-type": "application/json" });
      response.end(
        JSON.stringify({
          choices: [{ message: { content: "Architecture notes for Hello Factory" } }],
        }),
      );
    });
  });

  await new Promise<void>((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve());
  });

  try {
    const address = server.address() as AddressInfo;
    const provider = createOpenAiCompatibleProvider({
      model: "factory-model",
      baseUrl: `http://127.0.0.1:${address.port}/v1`,
      apiKey: "test-key",
      timeoutMs: 5000,
    });
    const result = await provider.complete({
      messages: [{ role: "user", content: "Design Hello Factory" }],
    });

    assert.equal(result.provider, "openai-compatible");
    assert.equal(result.model, "factory-model");
    assert.equal(result.text, "Architecture notes for Hello Factory");
    assert.equal(received.authorization, "Bearer test-key");
    assert.equal(received.body?.includes("\"model\":\"factory-model\""), true);
    assert.equal(received.body?.includes("Design Hello Factory"), true);
    assert.equal(received.body?.includes("max_tokens"), false);
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => {
        if (error) {
          reject(error);
          return;
        }
        resolve();
      });
    });
  }
});

test("openai-compatible provider sends max_tokens when LLM_MAX_TOKENS is set", async () => {
  let receivedBody = "";
  const server = createServer((request, response) => {
    const chunks: Buffer[] = [];
    request.on("data", (chunk: Buffer) => {
      chunks.push(chunk);
    });
    request.on("end", () => {
      receivedBody = Buffer.concat(chunks).toString("utf8");
      response.writeHead(200, { "content-type": "application/json" });
      response.end(
        JSON.stringify({
          choices: [{ message: { content: "Developed files" } }],
        }),
      );
    });
  });

  await new Promise<void>((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve());
  });

  try {
    const address = server.address() as AddressInfo;
    const provider = createLlmProvider(
      loadConfig({
        LLM_PROVIDER: "openai-compatible",
        LLM_MODEL: "factory-model",
        LLM_BASE_URL: `http://127.0.0.1:${address.port}/v1`,
        LLM_API_KEY: "test-key",
        LLM_MAX_TOKENS: "32768",
      }),
    );
    const result = await provider.complete({
      messages: [{ role: "user", content: "Develop the greeting app" }],
    });

    assert.equal(result.text, "Developed files");
    const parsed = JSON.parse(receivedBody) as { model: string; max_tokens?: number; messages: unknown[] };
    assert.equal(parsed.model, "factory-model");
    assert.equal(parsed.max_tokens, 32768);
    assert.equal(parsed.messages.length, 1);
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => {
        if (error) {
          reject(error);
          return;
        }
        resolve();
      });
    });
  }
});

test("openai-compatible provider omits max_tokens when LLM_MAX_TOKENS is not set", async () => {
  let receivedBody = "";
  const server = createServer((request, response) => {
    const chunks: Buffer[] = [];
    request.on("data", (chunk: Buffer) => {
      chunks.push(chunk);
    });
    request.on("end", () => {
      receivedBody = Buffer.concat(chunks).toString("utf8");
      response.writeHead(200, { "content-type": "application/json" });
      response.end(
        JSON.stringify({
          choices: [{ message: { content: "Developed files" } }],
        }),
      );
    });
  });

  await new Promise<void>((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve());
  });

  try {
    const address = server.address() as AddressInfo;
    const provider = createLlmProvider(
      loadConfig({
        LLM_PROVIDER: "openai-compatible",
        LLM_MODEL: "factory-model",
        LLM_BASE_URL: `http://127.0.0.1:${address.port}/v1`,
        LLM_API_KEY: "test-key",
      }),
    );
    await provider.complete({ messages: [{ role: "user", content: "Develop the greeting app" }] });

    const parsed = JSON.parse(receivedBody) as Record<string, unknown>;
    assert.equal(Object.prototype.hasOwnProperty.call(parsed, "max_tokens"), false);
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => {
        if (error) {
          reject(error);
          return;
        }
        resolve();
      });
    });
  }
});

test("openai-compatible provider reports a missing API key", async () => {
  const provider = createOpenAiCompatibleProvider({
    model: "factory-model",
    baseUrl: "http://127.0.0.1:9/v1",
    apiKey: "",
    timeoutMs: 5000,
  });

  await assert.rejects(
    () => provider.complete({ messages: [{ role: "user", content: "Design Hello Factory" }] }),
    (error: unknown) => error instanceof LlmError && error.code === "llm_unavailable",
  );
});
