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

      const architectRequest = request.messages.some(
        (message) => message.role === "system" && message.content.includes("You are the Architect Agent"),
      );

      return {
        provider: "mock",
        model,
        text: architectRequest
          ? JSON.stringify({
              summary: `Architecture for the submitted task.`,
              architecture: `A small web application that satisfies this requirement: ${lastUser.content}`,
              acceptanceCriteria: [
                "The design covers the submitted requirement.",
                "The acceptance criteria can be checked after implementation.",
              ],
            })
          : `Mock completion for: ${lastUser.content}`,
      };
    },
  };
}
