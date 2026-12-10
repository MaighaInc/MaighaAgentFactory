import assert from "node:assert/strict";
import test from "node:test";
import { formatHealthState, latestContainerHealth, parseContainerHealth } from "./containerHealth";

const firstCheck = {
  id: "run-1",
  status: "failed",
  createdAt: "2026-12-10T07:00:00.000Z",
  result: {
    dockerHealth: {
      containerName: "maigha-factory-task-1",
      hostPort: 3802,
      running: true,
      statusCode: 500,
      greetingFound: false,
      healthy: false,
      body: "unavailable",
    },
    errors: ["Generated application container health check failed."],
  },
};

const secondCheck = {
  id: "run-2",
  status: "succeeded",
  createdAt: "2026-12-10T07:01:00.000Z",
  result: {
    dockerHealth: {
      containerName: "maigha-factory-task-1",
      hostPort: 3802,
      running: true,
      statusCode: 200,
      greetingFound: true,
      healthy: true,
      body: "<h1>Hello Maigha AI Factory</h1>",
    },
    errors: [],
  },
};

test("parseContainerHealth returns checks newest first", () => {
  const records = parseContainerHealth({ runs: [firstCheck, secondCheck] });
  assert.equal(records.length, 2);
  assert.equal(records[0]?.id, "run-2");
  assert.equal(records[0]?.healthy, true);
  assert.equal(records[1]?.statusCode, 500);
});

test("latestContainerHealth returns the newest check", () => {
  const latest = latestContainerHealth(parseContainerHealth({ runs: [firstCheck, secondCheck] }));
  assert.equal(latest?.containerName, "maigha-factory-task-1");
  assert.equal(latest?.greetingFound, true);
  assert.equal(latestContainerHealth([]), null);
});

test("parseContainerHealth rejects an invalid collection", () => {
  assert.throws(() => parseContainerHealth({ runs: [{ id: "run-1" }] }), /invalid/);
});

test("parseContainerHealth keeps a failed check without a health result", () => {
  const records = parseContainerHealth({
    runs: [
      {
        id: "run-3",
        status: "failed",
        createdAt: "2026-12-10T07:02:00.000Z",
        result: { dockerHealth: null, errors: ["Docker health check failed."] },
      },
    ],
  });
  assert.equal(records.length, 1);
  assert.equal(records[0]?.healthy, null);
  assert.equal(records[0]?.errors[0], "Docker health check failed.");
  assert.equal(formatHealthState(true), "Healthy");
  assert.equal(formatHealthState(false), "Unhealthy");
  assert.equal(formatHealthState(null), "Not recorded");
});
