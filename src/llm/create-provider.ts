import type { FactoryConfig } from "../config.js";
import { createMockProvider } from "./mock-provider.js";
import { createOpenAiCompatibleProvider } from "./openai-compatible-provider.js";
import type { LlmProvider } from "./types.js";

export interface LlmStatus {
  provider: string;
  model: string;
  baseUrl: string | null;
  apiKeyConfigured: boolean;
  ready: boolean;
  costBudgetUsd: number;
}

export function describeLlmStatus(config: FactoryConfig): LlmStatus {
  const apiKeyConfigured = config.llmApiKey !== "";
  const ready = config.llmProvider === "mock" || apiKeyConfigured;

  return {
    provider: config.llmProvider,
    model: config.llmModel,
    baseUrl: config.llmProvider === "openai-compatible" ? config.llmBaseUrl : null,
    apiKeyConfigured,
    ready,
    costBudgetUsd: config.llmCostBudgetUsd,
  };
}

export function createLlmProvider(config: FactoryConfig): LlmProvider {
  if (config.llmProvider === "openai-compatible") {
    return createOpenAiCompatibleProvider({
      model: config.llmModel,
      baseUrl: config.llmBaseUrl,
      apiKey: config.llmApiKey,
      timeoutMs: config.llmTimeoutMs,
      ...(config.llmMaxTokens === null ? {} : { maxTokens: config.llmMaxTokens }),
    });
  }

  return createMockProvider(config.llmModel);
}
