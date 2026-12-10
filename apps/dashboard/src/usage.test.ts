import assert from "node:assert/strict";
import test from "node:test";
import { formatEstimatedCost, parseUsageEvents, parseUsageSummary } from "./usage";

const summary = {
  requestCount: 2,
  inputTokens: 10,
  outputTokens: 6,
  totalTokens: 16,
  estimatedCostUsd: 0.0000051,
  inputCostPerMillion: 0.15,
  outputCostPerMillion: 0.6,
};

test("parseUsageSummary accepts token totals and estimated cost", () => {
  const parsed = parseUsageSummary(summary);
  assert.equal(parsed.requestCount, 2);
  assert.equal(parsed.totalTokens, 16);
  assert.equal(parsed.estimatedCostUsd, 0.0000051);
});

test("parseUsageSummary rejects a payload without a request count", () => {
  assert.throws(() => parseUsageSummary({ ...summary, requestCount: "2" }), /invalid/);
});

test("parseUsageEvents accepts recorded model usage", () => {
  const events = parseUsageEvents({
    events: [
      {
        id: "usage-1",
        projectId: "project-1",
        taskId: "task-1",
        agentId: "architect",
        provider: "mock",
        model: "mock-model",
        inputTokens: 8,
        outputTokens: 4,
        totalTokens: 12,
        estimated: true,
        estimatedCostUsd: 0.0000036,
        createdAt: "2026-12-10T07:00:00.000Z",
      },
    ],
  });
  assert.equal(events.length, 1);
  assert.equal(events[0]?.agentId, "architect");
  assert.equal(events[0]?.estimated, true);
});

test("parseUsageEvents rejects an invalid event list", () => {
  assert.throws(() => parseUsageEvents({ events: [{ id: "usage-1" }] }), /invalid/);
});

test("formatEstimatedCost shows the estimated dollar amount", () => {
  assert.equal(formatEstimatedCost(0.0000051), "$0.000005");
  assert.equal(formatEstimatedCost(0), "$0.000000");
});
