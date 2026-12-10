import assert from "node:assert/strict";
import test from "node:test";
import {
  formatVerificationFlag,
  formatVerificationHealth,
  parseStagingVerification,
} from "./stagingVerification";

const stored = {
  projectId: "project-1",
  taskId: "task-1",
  containerName: "maigha-factory-staging-task-1",
  hostPort: 3804,
  running: true,
  statusCode: 200,
  body: "Hello Maigha AI Factory",
  greetingFound: true,
  healthy: true,
  createdAt: "2026-12-10T16:00:00.000Z",
  updatedAt: "2026-12-10T16:01:00.000Z",
};

test("parseStagingVerification reads a healthy staging verification", () => {
  const record = parseStagingVerification(stored);
  assert.equal(record.containerName, "maigha-factory-staging-task-1");
  assert.equal(record.statusCode, 200);
  assert.equal(record.healthy, true);
  assert.equal(formatVerificationHealth(record.healthy), "Healthy");
  assert.equal(formatVerificationFlag(record.greetingFound), "Yes");
});

test("parseStagingVerification keeps an unhealthy staging verification", () => {
  const record = parseStagingVerification({
    ...stored,
    running: false,
    statusCode: 0,
    body: "",
    greetingFound: false,
    healthy: false,
  });
  assert.equal(record.running, false);
  assert.equal(record.healthy, false);
  assert.equal(formatVerificationHealth(record.healthy), "Unhealthy");
  assert.equal(formatVerificationFlag(record.greetingFound), "No");
});

test("parseStagingVerification rejects an invalid payload", () => {
  assert.throws(() => parseStagingVerification({ containerName: "missing-fields" }), /invalid/);
});
