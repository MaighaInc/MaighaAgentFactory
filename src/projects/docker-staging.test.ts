import assert from "node:assert/strict";
import test from "node:test";
import { stagingContainerNameFor } from "./docker-staging.js";

test("stagingContainerNameFor creates a lowercase staging container name", () => {
  assert.equal(stagingContainerNameFor("A1B2-C3"), "maigha-factory-staging-a1b2-c3");
});

test("stagingContainerNameFor rejects a task id that cannot be used as a name", () => {
  assert.throws(() => stagingContainerNameFor("../escape"), /Docker container name/);
});
