import assert from "node:assert/strict";
import test from "node:test";
import { latestAgentStatus, parseAgent, parseAgentList, parseAgentRuns } from "./agents";

const architect = {
  id: "architect",
  name: "Architect Agent",
  stage: "ARCHITECTURE",
  responsibility: "Produce architecture documentation and acceptance criteria.",
};

test("parseAgentList accepts registered agents", () => {
  const agents = parseAgentList({ agents: [architect] });
  assert.equal(agents.length, 1);
  assert.equal(agents[0]?.stage, "ARCHITECTURE");
});

test("parseAgentList rejects an invalid collection", () => {
  assert.throws(() => parseAgentList({ agents: [{ id: "architect" }] }), /invalid/);
});

test("parseAgent accepts one registered agent", () => {
  assert.equal(parseAgent(architect).name, "Architect Agent");
});

test("latestAgentStatus reports the latest run or idle", () => {
  const runs = parseAgentRuns({
    runs: [
      { id: "run-1", agentId: "architect", status: "failed", createdAt: "2026-12-10T07:00:00.000Z" },
      { id: "run-2", agentId: "architect", status: "succeeded", createdAt: "2026-12-10T07:01:00.000Z" },
    ],
  });
  assert.equal(latestAgentStatus(runs, "architect"), "succeeded");
  assert.equal(latestAgentStatus(runs, "developer"), "idle");
});
