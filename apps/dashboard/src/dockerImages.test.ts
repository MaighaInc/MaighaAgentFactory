import assert from "node:assert/strict";
import test from "node:test";
import { latestDockerImage, parseDockerImages } from "./dockerImages";

const firstBuild = {
  id: "run-1",
  status: "succeeded",
  createdAt: "2026-12-10T07:00:00.000Z",
  result: {
    dockerBuild: {
      imageTag: "maigha-factory-task-1:latest",
      imageId: "sha256:first",
      logs: "first build",
    },
    errors: [],
  },
};

const secondBuild = {
  id: "run-2",
  status: "succeeded",
  createdAt: "2026-12-10T07:01:00.000Z",
  result: {
    dockerBuild: {
      imageTag: "maigha-factory-task-1:latest",
      imageId: "sha256:second",
      logs: "second build",
    },
    errors: [],
  },
};

test("parseDockerImages returns builds newest first", () => {
  const images = parseDockerImages({ runs: [firstBuild, secondBuild] });
  assert.equal(images.length, 2);
  assert.equal(images[0]?.id, "run-2");
  assert.equal(images[0]?.imageId, "sha256:second");
  assert.equal(images[1]?.imageTag, "maigha-factory-task-1:latest");
});

test("latestDockerImage returns the newest build", () => {
  const latest = latestDockerImage(parseDockerImages({ runs: [firstBuild, secondBuild] }));
  assert.equal(latest?.imageId, "sha256:second");
  assert.equal(latest?.logs, "second build");
});

test("parseDockerImages rejects an invalid collection", () => {
  assert.throws(() => parseDockerImages({ runs: [{ id: "run-1" }] }), /invalid/);
});

test("parseDockerImages keeps a failed build without an image", () => {
  const images = parseDockerImages({
    runs: [
      {
        id: "run-3",
        status: "failed",
        createdAt: "2026-12-10T07:02:00.000Z",
        result: { dockerBuild: null, errors: ["Docker build failed."] },
      },
    ],
  });
  assert.equal(images.length, 1);
  assert.equal(images[0]?.status, "failed");
  assert.equal(images[0]?.imageTag, null);
  assert.equal(images[0]?.errors[0], "Docker build failed.");
  assert.equal(latestDockerImage([]), null);
});
