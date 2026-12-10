import assert from "node:assert/strict";
import test from "node:test";
import { formatAgentLogMessage, parseAgentLogs } from "./agentLogs";

const architectRun = {
  id: "run-1",
  agentId: "architect",
  status: "succeeded",
  createdAt: "2026-12-10T07:00:00.000Z",
  result: {
    durationMs: 12,
    errors: [],
    outputArtifacts: [{ name: "architecture.md", content: "# Architecture" }],
  },
};

test("parseAgentLogs builds a log entry from a stored agent run", () => {
  const logs = parseAgentLogs({ runs: [architectRun] });
  assert.equal(logs.length, 1);
  assert.equal(logs[0]?.agentId, "architect");
  assert.equal(logs[0]?.durationMs, 12);
  assert.equal(logs[0]?.message, "architect succeeded in 12 ms. Artifacts: architecture.md");
});

test("parseAgentLogs keeps recorded errors in the log message", () => {
  const logs = parseAgentLogs({
    runs: [
      {
        ...architectRun,
        id: "run-2",
        status: "failed",
        result: {
          durationMs: 4,
          errors: ["Architecture output was unusable."],
          outputArtifacts: [],
        },
      },
    ],
  });
  assert.deepEqual(logs[0]?.errors, ["Architecture output was unusable."]);
  assert.equal(logs[0]?.message, "architect failed in 4 ms. Architecture output was unusable.");
});

test("parseAgentLogs rejects an invalid collection", () => {
  assert.throws(() => parseAgentLogs({ runs: [{ id: "run-1" }] }), /invalid/);
});

test("formatAgentLogMessage includes errors and artifact names", () => {
  assert.equal(
    formatAgentLogMessage("developer", "succeeded", 8, [], ["package.json", "server.js"]),
    "developer succeeded in 8 ms. Artifacts: package.json, server.js",
  );
});
