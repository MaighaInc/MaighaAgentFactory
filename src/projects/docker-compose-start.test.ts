import assert from "node:assert/strict";
import test from "node:test";
import { composeContainerNameFor, composeProjectNameFor } from "./docker-compose-start.js";

test("composeProjectNameFor creates a lowercase Compose project name", () => {
  assert.equal(composeProjectNameFor("A1B2-C3"), "maigha-compose-a1b2-c3");
});

test("composeContainerNameFor rejects a task id that cannot be used as a name", () => {
  assert.throws(() => composeContainerNameFor("../escape"), /Docker container name/);
});
