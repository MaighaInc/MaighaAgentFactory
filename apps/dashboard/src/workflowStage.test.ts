import assert from "node:assert/strict";
import test from "node:test";
import {
  elapsedSinceStageStart,
  formatStageElapsed,
  parseWorkflowStageStatus,
} from "./workflowStage";

const sample = {
  id: "workflow-1",
  projectId: "project-1",
  taskId: "task-1",
  state: "TASK_CREATED",
  stageStartedAt: "2026-12-10T18:56:00.000Z",
  createdAt: "2026-12-10T18:56:00.000Z",
  updatedAt: "2026-12-10T18:56:00.000Z",
};

test("parseWorkflowStageStatus reads the stage start time", () => {
  const status = parseWorkflowStageStatus(sample);
  assert.equal(status.workflowId, "workflow-1");
  assert.equal(status.state, "TASK_CREATED");
  assert.equal(status.stageStartedAt, "2026-12-10T18:56:00.000Z");
  assert.equal(status.projectId, "project-1");
});

test("parseWorkflowStageStatus reads a later stage start time", () => {
  const status = parseWorkflowStageStatus({
    ...sample,
    state: "ARCHITECTURE",
    stageStartedAt: "2026-12-10T18:57:00.000Z",
    updatedAt: "2026-12-10T18:57:00.000Z",
  });
  assert.equal(status.state, "ARCHITECTURE");
  assert.equal(status.stageStartedAt, "2026-12-10T18:57:00.000Z");
});

test("elapsedSinceStageStart measures time since the stage started", () => {
  assert.equal(elapsedSinceStageStart("2026-12-10T18:56:00.000Z", Date.parse("2026-12-10T18:56:02.500Z")), 2500);
  assert.equal(formatStageElapsed(2500), "2500 ms");
});

test("elapsedSinceStageStart stays at zero when the clock is earlier", () => {
  assert.equal(elapsedSinceStageStart("2026-12-10T18:56:02.000Z", Date.parse("2026-12-10T18:56:00.000Z")), 0);
});

test("parseWorkflowStageStatus rejects a missing stage start time", () => {
  assert.throws(() => parseWorkflowStageStatus({ ...sample, stageStartedAt: "" }), /invalid/);
  assert.throws(() => parseWorkflowStageStatus({ id: "workflow-1" }), /invalid/);
});
