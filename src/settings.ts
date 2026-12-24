import type { FactoryConfig } from "./config.js";
import { maxRepairCycles } from "./agents/qa-repair.js";
import { describeLlmStatus } from "./llm/create-provider.js";
import { concurrencyStatus } from "./workflow/parallel.js";
import { maxWorkflowRetries } from "./workflow/retries.js";

export interface FactorySettings {
  factoryName: string;
  llm: {
    provider: string;
    model: string;
    baseUrl: string | null;
    apiKeyConfigured: boolean;
    ready: boolean;
    timeoutMs: number;
    maxTokens: number | null;
    inputCostPerMillion: number;
    outputCostPerMillion: number;
    costBudgetUsd: number;
  };
  execution: {
    workflowTimeoutMs: number;
    maxConcurrentWorkflows: number;
    runningWorkflows: number;
    availableWorkflows: number;
    maxWorkflowRetries: number;
    maxRepairCycles: number;
  };
  github: {
    owner: string;
    tokenConfigured: boolean;
  };
  ports: {
    api: number;
    generatedApp: number;
    staging: number;
  };
  docker: {
    registryConfigured: boolean;
    registry: string | null;
  };
}

export function describeFactorySettings(config: FactoryConfig): FactorySettings {
  const llm = describeLlmStatus(config);
  const concurrency = concurrencyStatus(config.maxConcurrentWorkflows);

  return {
    factoryName: config.factoryName,
    llm: {
      provider: llm.provider,
      model: llm.model,
      baseUrl: llm.baseUrl,
      apiKeyConfigured: llm.apiKeyConfigured,
      ready: llm.ready,
      timeoutMs: config.llmTimeoutMs,
      maxTokens: config.llmMaxTokens,
      inputCostPerMillion: config.llmInputCostPerMillion,
      outputCostPerMillion: config.llmOutputCostPerMillion,
      costBudgetUsd: config.llmCostBudgetUsd,
    },
    execution: {
      workflowTimeoutMs: config.workflowTimeoutMs,
      maxConcurrentWorkflows: config.maxConcurrentWorkflows,
      runningWorkflows: concurrency.running,
      availableWorkflows: concurrency.available,
      maxWorkflowRetries,
      maxRepairCycles,
    },
    github: {
      owner: config.githubOwner,
      tokenConfigured: config.githubToken !== "",
    },
    ports: {
      api: config.apiPort,
      generatedApp: config.generatedAppPort,
      staging: config.stagingAppPort,
    },
    docker: {
      registryConfigured: config.dockerRegistry !== "",
      registry: config.dockerRegistry === "" ? null : config.dockerRegistry,
    },
  };
}
