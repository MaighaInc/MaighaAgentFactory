import assert from "node:assert/strict";
import test from "node:test";
import { registryImageFor } from "./docker-registry.js";

test("registryImageFor names a lowercase registry image", () => {
  assert.equal(
    registryImageFor("127.0.0.1:3803", "A1B2-C3"),
    "127.0.0.1:3803/maigha-factory-a1b2-c3:latest",
  );
});

test("registryImageFor rejects a task id that cannot be used as a tag", () => {
  assert.throws(() => registryImageFor("127.0.0.1:3803", "../escape"), /Docker image tag/);
});
