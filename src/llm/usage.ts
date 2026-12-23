import { AsyncLocalStorage } from "node:async_hooks";
import type { FactoryConfig } from "../config.js";
import type { LlmUsageEvent, LlmUsageFilter, LlmUsageSummary, ProjectStore } from "../projects/store.js";
import { createLlmProvider } from "./create-provider.js";
import { LlmError } from "./types.js";
import type { LlmCompletionRequest, LlmCompletionResult, LlmMessage, LlmProvider, LlmTokenUsage } from "./types.js";

export interface UsageContext {
  projectId: string | null;
  taskId: string | null;
  agentId: string | null;
}

const usageContext = new AsyncLocalStorage<UsageContext>();

export function withUsageContext<T>(context: UsageContext, action: () => Promise<T>): Promise<T> {
  return usageContext.run(context, action);
}

export function estimateTokens(text: string): number {
  if (text.length === 0) {
    return 0;
  }
  return Math.max(1, Math.ceil(text.length / 4));
}

export function estimateUsage(messages: LlmMessage[], text: string): LlmTokenUsage {
  const inputTokens = messages.reduce((sum, message) => sum + estimateTokens(message.content), 0);
  const outputTokens = estimateTokens(text);
  return {
    inputTokens,
    outputTokens,
    totalTokens: inputTokens + outputTokens,
    estimated: true,
  };
}

export function readProviderUsage(usage: unknown, messages: LlmMessage[], text: string): LlmTokenUsage {
  if (typeof usage !== "object" || usage === null) {
    return estimateUsage(messages, text);
  }
  const promptTokens = (usage as { prompt_tokens?: unknown }).prompt_tokens;
  const completionTokens = (usage as { completion_tokens?: unknown }).completion_tokens;
  const totalTokens = (usage as { total_tokens?: unknown }).total_tokens;
  if (
    typeof promptTokens !== "number" ||
    typeof completionTokens !== "number" ||
    !Number.isInteger(promptTokens) ||
    !Number.isInteger(completionTokens) ||
    promptTokens < 0 ||
    completionTokens < 0
  ) {
    return estimateUsage(messages, text);
  }
  const total =
    typeof totalTokens === "number" && Number.isInteger(totalTokens) && totalTokens >= 0
      ? totalTokens
      : promptTokens + completionTokens;
  return {
    inputTokens: promptTokens,
    outputTokens: completionTokens,
    totalTokens: total,
    estimated: false,
  };
}

export function estimateCostUsd(
  inputTokens: number,
  outputTokens: number,
  inputCostPerMillion: number,
  outputCostPerMillion: number,
): number {
  const cost = (inputTokens / 1_000_000) * inputCostPerMillion + (outputTokens / 1_000_000) * outputCostPerMillion;
  return Math.round(cost * 1_000_000_000) / 1_000_000_000;
}

export function createMonitoredLlmProvider(config: FactoryConfig, projects: ProjectStore): LlmProvider {
  const provider = createLlmProvider(config);
  return {
    id: provider.id,
    model: provider.model,
    async complete(request: LlmCompletionRequest): Promise<LlmCompletionResult> {
      if (projects.summarizeLlmUsage().estimatedCostUsd >= config.llmCostBudgetUsd) {
        throw new LlmError(
          "llm_budget_exceeded",
          `Estimated model cost has reached the configured budget of ${config.llmCostBudgetUsd} USD.`,
        );
      }
      const completion = await provider.complete(request);
      const context = usageContext.getStore();
      projects.recordLlmUsage({
        projectId: context?.projectId ?? null,
        taskId: context?.taskId ?? null,
        agentId: context?.agentId ?? null,
        provider: completion.provider,
        model: completion.model,
        inputTokens: completion.usage.inputTokens,
        outputTokens: completion.usage.outputTokens,
        totalTokens: completion.usage.totalTokens,
        estimated: completion.usage.estimated,
        estimatedCostUsd: estimateCostUsd(
          completion.usage.inputTokens,
          completion.usage.outputTokens,
          config.llmInputCostPerMillion,
          config.llmOutputCostPerMillion,
        ),
      });
      return completion;
    },
  };
}

export function usageSummaryResponse(
  projects: ProjectStore,
  config: FactoryConfig,
  filter: LlmUsageFilter = {},
): LlmUsageSummary & {
  inputCostPerMillion: number;
  outputCostPerMillion: number;
  costBudgetUsd: number;
  budgetReached: boolean;
  remainingBudgetUsd: number;
} {
  const totalSpent = projects.summarizeLlmUsage().estimatedCostUsd;
  const remaining = Math.max(0, config.llmCostBudgetUsd - totalSpent);
  return {
    ...projects.summarizeLlmUsage(filter),
    inputCostPerMillion: config.llmInputCostPerMillion,
    outputCostPerMillion: config.llmOutputCostPerMillion,
    costBudgetUsd: config.llmCostBudgetUsd,
    budgetReached: totalSpent >= config.llmCostBudgetUsd,
    remainingBudgetUsd: Math.round(remaining * 1_000_000_000) / 1_000_000_000,
  };
}

export type { LlmUsageEvent };
