import assert from "node:assert/strict";
import test from "node:test";
import { parseRegistryPush } from "./registryPush";

const stored = {
  projectId: "project-1",
  taskId: "task-1",
  registry: "127.0.0.1:3803",
  sourceImage: "maigha-factory-task-1:latest",
  registryImage: "127.0.0.1:3803/maigha-factory-task-1:latest",
  imageId: "sha256:abc",
  digest: "127.0.0.1:3803/maigha-factory-task-1@sha256:def",
  createdAt: "2026-12-10T16:00:00.000Z",
  updatedAt: "2026-12-10T16:01:00.000Z",
};

test("parseRegistryPush reads a stored registry push", () => {
  const record = parseRegistryPush(stored);
  assert.equal(record.registry, "127.0.0.1:3803");
  assert.equal(record.registryImage, "127.0.0.1:3803/maigha-factory-task-1:latest");
  assert.equal(record.digest, "127.0.0.1:3803/maigha-factory-task-1@sha256:def");
});

test("parseRegistryPush accepts an empty digest", () => {
  const record = parseRegistryPush({ ...stored, digest: "" });
  assert.equal(record.digest, "");
  assert.equal(record.sourceImage, "maigha-factory-task-1:latest");
});

test("parseRegistryPush rejects an invalid payload", () => {
  assert.throws(() => parseRegistryPush({ registry: "missing-fields" }), /invalid/);
});
