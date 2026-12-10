import assert from "node:assert/strict";
import test from "node:test";
import { formatComposeFlag, latestComposeStart, parseComposeStarts } from "./composeStart";

const firstStart = {
  id: "run-1",
  status: "failed",
  createdAt: "2026-12-10T07:00:00.000Z",
  result: {
    dockerComposeStart: {
      projectName: "maigha-compose-task-1",
      containerName: "maigha-compose-task-1",
      containerId: "abc",
      hostPort: 3802,
      running: false,
      statusCode: 0,
      greetingFound: false,
      body: "",
    },
    errors: ["Generated application did not start with Docker Compose."],
  },
};

const secondStart = {
  id: "run-2",
  status: "succeeded",
  createdAt: "2026-12-10T07:01:00.000Z",
  result: {
    dockerComposeStart: {
      projectName: "maigha-compose-task-1",
      containerName: "maigha-compose-task-1",
      containerId: "def",
      hostPort: 3802,
      running: true,
      statusCode: 200,
      greetingFound: true,
      body: "Hello Maigha AI Factory",
    },
    errors: [],
  },
};

test("parseComposeStarts returns starts newest first", () => {
  const records = parseComposeStarts({ runs: [firstStart, secondStart] });
  assert.equal(records.length, 2);
  assert.equal(records[0]?.id, "run-2");
  assert.equal(records[0]?.containerName, "maigha-compose-task-1");
  assert.equal(records[0]?.greetingFound, true);
  assert.equal(records[1]?.running, false);
  assert.equal(latestComposeStart(records)?.hostPort, 3802);
});

test("parseComposeStarts keeps a failed start without Compose details", () => {
  const records = parseComposeStarts({
    runs: [
      {
        id: "run-3",
        status: "failed",
        createdAt: "2026-12-10T07:02:00.000Z",
        result: { dockerComposeStart: null, errors: ["A generated docker-compose.yml is required."] },
      },
    ],
  });
  assert.equal(records[0]?.containerName, null);
  assert.equal(formatComposeFlag(records[0]?.running ?? null), "Not recorded");
  assert.equal(records[0]?.errors[0], "A generated docker-compose.yml is required.");
});

test("parseComposeStarts rejects an invalid payload", () => {
  assert.throws(() => parseComposeStarts({ runs: [{ id: "bad" }] }), /invalid/);
});
