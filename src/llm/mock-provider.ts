import type { LlmCompletionRequest, LlmCompletionResult, LlmProvider } from "./types.js";
import { LlmError } from "./types.js";

export function createMockProvider(model: string): LlmProvider {
  return {
    id: "mock",
    model,
    async complete(request: LlmCompletionRequest): Promise<LlmCompletionResult> {
      const lastUser = [...request.messages].reverse().find((message) => message.role === "user");
      if (!lastUser) {
        throw new LlmError("invalid_llm", "A user message is required.");
      }

      return {
        provider: "mock",
        model,
        text: `Mock completion for: ${lastUser.content}`,
      };
    },
  };
}
