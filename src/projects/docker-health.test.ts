import assert from "node:assert/strict";
import test from "node:test";
import { verifyContainerHealth } from "./docker-health.js";

test("verifyContainerHealth rejects a task id that cannot be used as a name", async () => {
  await assert.rejects(() => verifyContainerHealth("../escape", 3802), /Docker container name/);
});
