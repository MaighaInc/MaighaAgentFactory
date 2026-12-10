import assert from "node:assert/strict";
import test from "node:test";
import { parseFactorySettings } from "./settings";

const settings = {
  factoryName: "Maigha AI Agent Factory",
  llm: {
    provider: "mock",
    model: "mock-model",
    baseUrl: null,
    apiKeyConfigured: false,
    ready: true,
    timeoutMs: 30000,
    inputCostPerMillion: 0.15,
    outputCostPerMillion: 0.6,
  },
  execution: {
    workflowTimeoutMs: 300000,
    maxConcurrentWorkflows: 2,
    runningWorkflows: 0,
    availableWorkflows: 2,
    maxWorkflowRetries: 3,
    maxRepairCycles: 3,
  },
  github: {
    owner: "MaighaInc",
    tokenConfigured: false,
  },
  ports: {
    api: 3800,
    generatedApp: 3802,
    staging: 3804,
  },
  docker: {
    registryConfigured: false,
    registry: null,
  },
};

test("parseFactorySettings accepts model configuration and execution limits", () => {
  const parsed = parseFactorySettings(settings);
  assert.equal(parsed.llm.provider, "mock");
  assert.equal(parsed.llm.apiKeyConfigured, false);
  assert.equal(parsed.execution.maxConcurrentWorkflows, 2);
  assert.equal(parsed.execution.maxWorkflowRetries, 3);
  assert.equal(parsed.github.tokenConfigured, false);
  assert.equal(parsed.ports.api, 3800);
});

test("parseFactorySettings rejects a payload without execution limits", () => {
  assert.throws(
    () =>
      parseFactorySettings({
        ...settings,
        execution: { workflowTimeoutMs: 300000 },
      }),
    /invalid/,
  );
});
