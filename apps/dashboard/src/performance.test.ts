import assert from "node:assert/strict";
import test from "node:test";
import { formatSuccessRate, parseAgentPerformance, parseAgentPerformanceList } from "./performance";

const architect = {
  agentId: "architect",
  name: "Architect Agent",
  runCount: 1,
  succeededCount: 1,
  failedCount: 0,
  successRate: 1,
  totalDurationMs: 7,
  averageDurationMs: 7,
  projectCount: 1,
  taskCount: 1,
  totalTokens: 241,
  estimatedCostUsd: 0.00009825,
  lastRunAt: "2026-12-10T11:02:24.470Z",
  lastStatus: "succeeded" as const,
};

test("parseAgentPerformanceList accepts agent metrics", () => {
  const agents = parseAgentPerformanceList({ agents: [architect] });
  assert.equal(agents.length, 1);
  assert.equal(agents[0]?.runCount, 1);
  assert.equal(agents[0]?.successRate, 1);
  assert.equal(agents[0]?.lastStatus, "succeeded");
});

test("parseAgentPerformance accepts one agent metric record", () => {
  assert.equal(parseAgentPerformance(architect).name, "Architect Agent");
});

test("parseAgentPerformanceList rejects an invalid collection", () => {
  assert.throws(() => parseAgentPerformanceList({ agents: [{ agentId: "architect" }] }), /invalid/);
});

test("formatSuccessRate shows the success rate as a percentage", () => {
  assert.equal(formatSuccessRate(1), "100%");
  assert.equal(formatSuccessRate(0), "0%");
  assert.equal(formatSuccessRate(0.5), "50%");
});
