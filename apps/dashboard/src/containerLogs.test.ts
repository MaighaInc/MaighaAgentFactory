import assert from "node:assert/strict";
import test from "node:test";
import { formatStartupFound, latestContainerLogs, parseContainerLogs } from "./containerLogs";

const firstCapture = {
  id: "run-1",
  status: "failed",
  createdAt: "2026-12-10T07:00:00.000Z",
  result: {
    dockerLogs: {
      containerName: "maigha-factory-task-1",
      imageTag: "maigha-factory-task-1:latest",
      logs: "starting",
      startupFound: false,
    },
    errors: ["Generated application container logs did not include the startup message."],
  },
};

const secondCapture = {
  id: "run-2",
  status: "succeeded",
  createdAt: "2026-12-10T07:01:00.000Z",
  result: {
    dockerLogs: {
      containerName: "maigha-factory-task-1",
      imageTag: "maigha-factory-task-1:latest",
      logs: "Hello Maigha AI Factory listening on 3802",
      startupFound: true,
    },
    errors: [],
  },
};

test("parseContainerLogs returns captures newest first", () => {
  const records = parseContainerLogs({ runs: [firstCapture, secondCapture] });
  assert.equal(records.length, 2);
  assert.equal(records[0]?.id, "run-2");
  assert.equal(records[0]?.startupFound, true);
  assert.equal(records[1]?.logs, "starting");
});

test("latestContainerLogs returns the newest capture", () => {
  const latest = latestContainerLogs(parseContainerLogs({ runs: [firstCapture, secondCapture] }));
  assert.equal(latest?.containerName, "maigha-factory-task-1");
  assert.equal(latest?.imageTag, "maigha-factory-task-1:latest");
  assert.equal(latestContainerLogs([]), null);
});

test("parseContainerLogs rejects an invalid collection", () => {
  assert.throws(() => parseContainerLogs({ runs: [{ id: "run-1" }] }), /invalid/);
});

test("parseContainerLogs keeps a failed capture without logs", () => {
  const records = parseContainerLogs({
    runs: [
      {
        id: "run-3",
        status: "failed",
        createdAt: "2026-12-10T07:02:00.000Z",
        result: { dockerLogs: null, errors: ["Docker log capture failed."] },
      },
    ],
  });
  assert.equal(records.length, 1);
  assert.equal(records[0]?.startupFound, null);
  assert.equal(records[0]?.errors[0], "Docker log capture failed.");
  assert.equal(formatStartupFound(true), "Yes");
  assert.equal(formatStartupFound(false), "No");
  assert.equal(formatStartupFound(null), "Not recorded");
});
