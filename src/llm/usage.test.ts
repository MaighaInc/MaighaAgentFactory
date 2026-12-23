import assert from "node:assert/strict";
import test from "node:test";
import { loadConfig } from "../config.js";
import { openProjectStore } from "../projects/store.js";
import { createMockProvider } from "./mock-provider.js";
import { estimateCostUsd, estimateTokens, estimateUsage, readProviderUsage, withUsageContext } from "./usage.js";
import { createMonitoredLlmProvider, usageSummaryResponse } from "./usage.js";
import { LlmError } from "./types.js";

test("estimateTokens counts empty text as zero and other text by length", () => {
  assert.equal(estimateTokens(""), 0);
  assert.equal(estimateTokens("abcd"), 1);
  assert.equal(estimateTokens("abcde"), 2);
});

test("estimateUsage sums input and output tokens", () => {
  const usage = estimateUsage([{ role: "user", content: "abcd" }], "abcdefgh");
  assert.equal(usage.inputTokens, 1);
  assert.equal(usage.outputTokens, 2);
  assert.equal(usage.totalTokens, 3);
  assert.equal(usage.estimated, true);
});

test("readProviderUsage keeps reported token counts", () => {
  const usage = readProviderUsage(
    { prompt_tokens: 12, completion_tokens: 4, total_tokens: 16 },
    [{ role: "user", content: "abcd" }],
    "done",
  );
  assert.equal(usage.inputTokens, 12);
  assert.equal(usage.outputTokens, 4);
  assert.equal(usage.totalTokens, 16);
  assert.equal(usage.estimated, false);
});

test("estimateCostUsd applies the configured rates", () => {
  assert.equal(estimateCostUsd(1_000_000, 500_000, 0.15, 0.6), 0.45);
});

test("monitored completions record attributed usage", async () => {
  const projects = openProjectStore(":memory:");
  try {
    const provider = createMonitoredLlmProvider(loadConfig({}), projects);
    await withUsageContext({ projectId: "project-1", taskId: "task-1", agentId: "architect" }, () =>
      provider.complete({ messages: [{ role: "user", content: "Design Hello Factory" }] }),
    );
    await provider.complete({ messages: [{ role: "user", content: "Design Hello Factory" }] });

    const summary = projects.summarizeLlmUsage();
    assert.equal(summary.requestCount, 2);
    assert.equal(summary.totalTokens > 0, true);
    assert.equal(summary.estimatedCostUsd > 0, true);
    assert.equal(projects.summarizeLlmUsage({ projectId: "project-1" }).requestCount, 1);
    assert.equal(projects.summarizeLlmUsage({ agentId: "architect" }).requestCount, 1);
    const events = projects.listLlmUsage();
    assert.equal(events.length, 2);
    assert.equal(events[0]?.projectId, null);
    assert.equal(events[1]?.agentId, "architect");
  } finally {
    projects.close();
  }
});

test("monitored completions stop when the cost budget is reached", async () => {
  const projects = openProjectStore(":memory:");
  try {
    const config = loadConfig({ LLM_COST_BUDGET_USD: "0.000001" });
    const provider = createMonitoredLlmProvider(config, projects);
    const request = { messages: [{ role: "user" as const, content: "Design Hello Factory" }] };

    const first = await provider.complete(request);
    assert.equal(first.provider, "mock");
    assert.equal(projects.summarizeLlmUsage().requestCount, 1);
    assert.equal(projects.summarizeLlmUsage().estimatedCostUsd >= config.llmCostBudgetUsd, true);

    await assert.rejects(
      () => provider.complete(request),
      (error: unknown) => error instanceof LlmError && error.code === "llm_budget_exceeded",
    );
    assert.equal(projects.summarizeLlmUsage().requestCount, 1);
    assert.equal(projects.listLlmUsage().length, 1);

    const summary = usageSummaryResponse(projects, config);
    assert.equal(summary.requestCount, 1);
    assert.equal(summary.costBudgetUsd, 0.000001);
    assert.equal(summary.budgetReached, true);
    assert.equal(summary.remainingBudgetUsd, 0);
  } finally {
    projects.close();
  }
});

test("mock provider reports estimated token usage", async () => {
  const result = await createMockProvider("mock-model").complete({
    messages: [{ role: "user", content: "Design Hello Factory" }],
  });
  assert.equal(result.usage.estimated, true);
  assert.equal(result.usage.totalTokens, result.usage.inputTokens + result.usage.outputTokens);
  assert.equal(result.usage.inputTokens > 0, true);
});
