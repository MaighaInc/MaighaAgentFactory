import assert from "node:assert/strict";
import test from "node:test";
import { latestTestResult, parseTestResults } from "./testResults";

const passing = {
  id: "run-1",
  status: "succeeded",
  createdAt: "2026-12-10T07:00:00.000Z",
  result: {
    testResults: {
      passed: true,
      cases: [{ id: "case-1", name: "Greeting", passed: true, actual: "Hello Maigha AI Factory" }],
    },
  },
};

const failing = {
  id: "run-2",
  status: "succeeded",
  createdAt: "2026-12-10T07:01:00.000Z",
  result: {
    testResults: {
      passed: false,
      cases: [{ id: "case-1", name: "Greeting", passed: false, actual: "Hello elsewhere" }],
    },
  },
};

test("parseTestResults returns executions newest first", () => {
  const results = parseTestResults({ runs: [passing, failing] });
  assert.equal(results.length, 2);
  assert.equal(results[0]?.id, "run-2");
  assert.equal(results[0]?.passed, false);
  assert.equal(results[1]?.cases[0]?.actual, "Hello Maigha AI Factory");
});

test("latestTestResult returns the newest execution", () => {
  const latest = latestTestResult(parseTestResults({ runs: [passing, failing] }));
  assert.equal(latest?.passed, false);
  assert.equal(latest?.cases[0]?.name, "Greeting");
});

test("parseTestResults rejects an invalid collection", () => {
  assert.throws(() => parseTestResults({ runs: [{ id: "run-1" }] }), /invalid/);
});

test("parseTestResults skips runs without stored results", () => {
  const results = parseTestResults({
    runs: [{ id: "run-3", status: "failed", createdAt: "2026-12-10T07:02:00.000Z", result: { testResults: null } }],
  });
  assert.equal(results.length, 0);
  assert.equal(latestTestResult(results), null);
});
