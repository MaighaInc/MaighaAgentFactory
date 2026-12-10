import assert from "node:assert/strict";
import test from "node:test";
import { findRegisteredAgent, listRegisteredAgents } from "./registry.js";

test("agent registry lists the four workflow agents in stage order", () => {
  const agents = listRegisteredAgents();

  assert.deepEqual(
    agents.map((agent) => agent.id),
    ["architect", "developer", "qa", "devops"],
  );
  assert.deepEqual(
    agents.map((agent) => agent.stage),
    ["ARCHITECTURE", "DEVELOPMENT", "TESTING", "DOCKER_BUILD"],
  );
});

test("agent registry finds a registered agent and ignores an unknown id", () => {
  assert.equal(findRegisteredAgent("qa")?.name, "QA Agent");
  assert.equal(findRegisteredAgent("unknown"), undefined);
});
