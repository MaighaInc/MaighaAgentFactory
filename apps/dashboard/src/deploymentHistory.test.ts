import assert from "node:assert/strict";
import test from "node:test";
import { formatDeploymentEvent, parseDeploymentHistory } from "./deploymentHistory";

const pushed = {
  id: "event-1",
  projectId: "project-1",
  taskId: "task-1",
  event: "registry_pushed",
  status: "succeeded",
  detail: "Pushed registry image",
  createdAt: "2026-12-10T07:00:00.000Z",
};

const verified = {
  id: "event-2",
  projectId: "project-1",
  taskId: "task-1",
  event: "deployment_verified",
  status: "failed",
  detail: "Staging deployment is not healthy.",
  createdAt: "2026-12-10T07:01:00.000Z",
};

test("parseDeploymentHistory returns events newest first", () => {
  const records = parseDeploymentHistory({ events: [pushed, verified] });
  assert.equal(records.length, 2);
  assert.equal(records[0]?.id, "event-2");
  assert.equal(records[0]?.status, "failed");
  assert.equal(records[1]?.event, "registry_pushed");
});

test("parseDeploymentHistory accepts an empty history", () => {
  assert.deepEqual(parseDeploymentHistory({ events: [] }), []);
});

test("parseDeploymentHistory rejects an invalid payload", () => {
  assert.throws(() => parseDeploymentHistory({ events: [{ id: "bad" }] }), /invalid/);
});

test("formatDeploymentEvent names the recorded deployment events", () => {
  assert.equal(formatDeploymentEvent("registry_pushed"), "Registry push");
  assert.equal(formatDeploymentEvent("staging_deployed"), "Staging deployment");
  assert.equal(formatDeploymentEvent("deployment_verified"), "Deployment verification");
});
