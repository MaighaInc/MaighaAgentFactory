import { LlmError, type LlmCompletionRequest, type LlmMessage, type LlmRole } from "./types.js";

const roles: readonly LlmRole[] = ["system", "user", "assistant"];

function isRole(value: string): value is LlmRole {
  return (roles as readonly string[]).includes(value);
}

export function parseCompletionRequest(body: unknown): LlmCompletionRequest {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new LlmError("invalid_llm", "Completion body must be an object.");
  }

  const messages = (body as { messages?: unknown }).messages;
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > 20) {
    throw new LlmError("invalid_llm", "messages must contain between 1 and 20 items.");
  }

  const parsed: LlmMessage[] = messages.map((item, index) => {
    if (typeof item !== "object" || item === null || Array.isArray(item)) {
      throw new LlmError("invalid_llm", `Message ${index + 1} must be an object.`);
    }

    const role = (item as { role?: unknown }).role;
    const content = (item as { content?: unknown }).content;
    if (typeof role !== "string" || !isRole(role)) {
      throw new LlmError("invalid_llm", `Message ${index + 1} has an invalid role.`);
    }
    if (typeof content !== "string" || content.trim() === "") {
      throw new LlmError("invalid_llm", `Message ${index + 1} content is required.`);
    }
    if (content.trim().length > 8000) {
      throw new LlmError("invalid_llm", `Message ${index + 1} content must be 8000 characters or fewer.`);
    }

    return { role, content: content.trim() };
  });

  return { messages: parsed };
}
