import assert from "node:assert/strict";
import test from "node:test";
import { containerNameFor } from "./docker-start.js";

test("containerNameFor creates a lowercase factory container name", () => {
  assert.equal(containerNameFor("A1B2-C3"), "maigha-factory-a1b2-c3");
});

test("containerNameFor rejects a task id that cannot be used as a name", () => {
  assert.throws(() => containerNameFor("../escape"), /Docker container name/);
});
