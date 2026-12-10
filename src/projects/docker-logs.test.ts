import assert from "node:assert/strict";
import test from "node:test";
import { captureContainerLogs } from "./docker-logs.js";

test("captureContainerLogs rejects a task id that cannot be used as a name", async () => {
  await assert.rejects(() => captureContainerLogs("../escape", "maigha-factory-demo:latest"), /Docker container name/);
});
