import assert from "node:assert/strict";
import test from "node:test";
import {
  deploymentReportArtifact,
  dockerBuildFailureReport,
  dockerBuildReportFromResult,
} from "./devops-documents.js";

test("docker build report stores the image tag and id", () => {
  const report = dockerBuildReportFromResult({
    imageTag: "maigha-factory-task-1:latest",
    imageId: "sha256:abc",
    logs: "built",
  });

  assert.equal(report.name, "docker-build-report.json");
  assert.equal(report.content.includes('"status": "succeeded"'), true);
  assert.equal(report.content.includes("maigha-factory-task-1:latest"), true);
  assert.equal(report.content.includes("sha256:abc"), true);
});

test("failed docker build report records the failure message", () => {
  const report = dockerBuildFailureReport("Generated workspace is missing Dockerfile.");
  assert.equal(report.name, "docker-build-report.json");
  assert.equal(report.content.includes('"status": "failed"'), true);
  assert.equal(report.content.includes("missing Dockerfile"), true);
});

test("deployment report describes the staging result", () => {
  const report = deploymentReportArtifact({
    status: "succeeded",
    summary: "The approved application was deployed to staging.",
    containerName: "maigha-factory-staging-task-1",
    image: "maigha-factory-task-1:latest",
    hostPort: 3804,
    running: true,
  });

  assert.equal(report.name, "deployment-report.md");
  assert.equal(report.content.startsWith("# Deployment report"), true);
  assert.equal(report.content.includes("maigha-factory-staging-task-1"), true);
  assert.equal(report.content.includes("Host port: 3804"), true);
  assert.equal(report.content.includes("Running: Yes"), true);
});
