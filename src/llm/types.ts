export type LlmRole = "system" | "user" | "assistant";

export interface LlmMessage {
  role: LlmRole;
  content: string;
}

export interface LlmCompletionRequest {
  messages: LlmMessage[];
}

export interface LlmTokenUsage {
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  estimated: boolean;
}

export interface LlmCompletionResult {
  provider: string;
  model: string;
  text: string;
  usage: LlmTokenUsage;
}

export interface LlmProvider {
  readonly id: string;
  readonly model: string;
  complete(request: LlmCompletionRequest): Promise<LlmCompletionResult>;
}

export class LlmError extends Error {
  readonly code: "invalid_llm" | "llm_unavailable" | "llm_failed" | "llm_budget_exceeded";

  constructor(code: "invalid_llm" | "llm_unavailable" | "llm_failed" | "llm_budget_exceeded", message: string) {
    super(message);
    this.name = "LlmError";
    this.code = code;
  }
}
