import assert from "node:assert/strict";
import test from "node:test";
import { imageTagFor } from "./docker-build.js";

test("imageTagFor creates a lowercase factory image tag", () => {
  assert.equal(imageTagFor("A1B2-C3"), "maigha-factory-a1b2-c3:latest");
});

test("imageTagFor rejects a task id that cannot be used as a tag", () => {
  assert.throws(() => imageTagFor("../escape"), /Docker image tag/);
});
