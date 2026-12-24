import type { LlmCompletionRequest, LlmCompletionResult, LlmProvider } from "./types.js";
import { LlmError } from "./types.js";
import { readProviderUsage } from "./usage.js";

export interface OpenAiCompatibleOptions {
  model: string;
  baseUrl: string;
  apiKey: string;
  timeoutMs: number;
  maxTokens?: number;
  fetchImpl?: typeof fetch;
}

interface ChatCompletionResponse {
  choices?: Array<{
    message?: {
      content?: unknown;
    };
  }>;
  usage?: unknown;
}

export function createOpenAiCompatibleProvider(options: OpenAiCompatibleOptions): LlmProvider {
  const fetchImpl = options.fetchImpl ?? fetch;

  return {
    id: "openai-compatible",
    model: options.model,
    async complete(request: LlmCompletionRequest): Promise<LlmCompletionResult> {
      if (options.apiKey === "") {
        throw new LlmError("llm_unavailable", "LLM_API_KEY is required for the openai-compatible provider.");
      }

      const endpoint = `${options.baseUrl.replace(/\/$/, "")}/chat/completions`;
      let response: Response;

      try {
        response = await fetchImpl(endpoint, {
          method: "POST",
          headers: {
            "content-type": "application/json",
            authorization: `Bearer ${options.apiKey}`,
          },
          body: JSON.stringify({
            model: options.model,
            messages: request.messages,
            ...(typeof options.maxTokens === "number" ? { max_tokens: options.maxTokens } : {}),
          }),
          signal: AbortSignal.timeout(options.timeoutMs),
        });
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "LLM request failed";
        throw new LlmError("llm_failed", message);
      }

      if (!response.ok) {
        throw new LlmError("llm_failed", `LLM request failed with status ${response.status}.`);
      }

      const body = (await response.json()) as ChatCompletionResponse;
      const content = body.choices?.[0]?.message?.content;
      if (typeof content !== "string" || content.trim() === "") {
        throw new LlmError("llm_failed", "LLM response did not include completion text.");
      }

      return {
        provider: "openai-compatible",
        model: options.model,
        text: content,
        usage: readProviderUsage(body.usage, request.messages, content),
      };
    },
  };
}
