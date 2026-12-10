import assert from "node:assert/strict";
import test from "node:test";
import { openProjectStore } from "../projects/store.js";
import { getAgentPerformance, listAgentPerformance } from "./performance.js";

test("agent performance metrics summarize stored runs", () => {
  const projects = openProjectStore(":memory:");
  try {
    const empty = listAgentPerformance(projects);
    assert.equal(empty.length, 4);
    assert.equal(empty.every((agent) => agent.runCount === 0 && agent.successRate === 0 && agent.lastRunAt === null), true);

    const project = projects.createProject({ name: "Hello Factory", description: "Metrics" });
    const task = projects.createTask(project.id, { title: "Greeting", description: "Show the greeting" });
    assert.ok(task);

    projects.saveAgentRun(project.id, task.id, {
      taskId: task.id,
      agentId: "architect",
      status: "succeeded",
      inputReferences: [],
      outputArtifacts: [],
      architecture: null,
      errors: [],
      durationMs: 40,
      modelUsage: null,
    });
    projects.saveAgentRun(project.id, task.id, {
      taskId: task.id,
      agentId: "architect",
      status: "failed",
      inputReferences: [],
      outputArtifacts: [],
      architecture: null,
      errors: ["failed"],
      durationMs: 20,
      modelUsage: null,
    });
    projects.saveAgentRun(project.id, task.id, {
      taskId: task.id,
      agentId: "qa-execute",
      status: "succeeded",
      inputReferences: [],
      outputArtifacts: [],
      architecture: null,
      errors: [],
      durationMs: 10,
      modelUsage: null,
    });
    projects.recordLlmUsage({
      projectId: project.id,
      taskId: task.id,
      agentId: "architect",
      provider: "mock",
      model: "mock-model",
      inputTokens: 10,
      outputTokens: 6,
      totalTokens: 16,
      estimated: true,
      estimatedCostUsd: 0.0000051,
    });

    const architect = getAgentPerformance(projects, "architect");
    assert.equal(architect?.runCount, 2);
    assert.equal(architect?.succeededCount, 1);
    assert.equal(architect?.failedCount, 1);
    assert.equal(architect?.successRate, 0.5);
    assert.equal(architect?.totalDurationMs, 60);
    assert.equal(architect?.averageDurationMs, 30);
    assert.equal(architect?.projectCount, 1);
    assert.equal(architect?.taskCount, 1);
    assert.equal(architect?.totalTokens, 16);
    assert.equal(architect?.estimatedCostUsd, 0.0000051);
    assert.equal(architect?.lastStatus, "failed");

    const qa = getAgentPerformance(projects, "qa");
    assert.equal(qa?.runCount, 1);
    assert.equal(qa?.successRate, 1);
    assert.equal(getAgentPerformance(projects, "missing"), undefined);

    const projectMetrics = listAgentPerformance(projects, { projectId: project.id, taskId: task.id });
    assert.equal(projectMetrics.find((agent) => agent.agentId === "architect")?.runCount, 2);
  } finally {
    projects.close();
  }
});
