import { apiFetch } from "./auth";
export interface UsageSummary {
  requestCount: number;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  estimatedCostUsd: number;
  inputCostPerMillion: number;
  outputCostPerMillion: number;
}

export interface UsageEvent {
  id: string;
  projectId: string | null;
  taskId: string | null;
  agentId: string | null;
  provider: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  estimated: boolean;
  estimatedCostUsd: number;
  createdAt: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readNumber(record: Record<string, unknown>, key: string): number {
  const value = record[key];
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new Error("Usage response was invalid.");
  }
  return value;
}

function readString(record: Record<string, unknown>, key: string): string {
  const value = record[key];
  if (typeof value !== "string" || value === "") {
    throw new Error("Usage response was invalid.");
  }
  return value;
}

function readNullableString(record: Record<string, unknown>, key: string): string | null {
  const value = record[key];
  if (value === null) {
    return null;
  }
  if (typeof value !== "string") {
    throw new Error("Usage response was invalid.");
  }
  return value;
}

export function parseUsageSummary(value: unknown): UsageSummary {
  if (!isRecord(value)) {
    throw new Error("Usage response was invalid.");
  }

  return {
    requestCount: readNumber(value, "requestCount"),
    inputTokens: readNumber(value, "inputTokens"),
    outputTokens: readNumber(value, "outputTokens"),
    totalTokens: readNumber(value, "totalTokens"),
    estimatedCostUsd: readNumber(value, "estimatedCostUsd"),
    inputCostPerMillion: readNumber(value, "inputCostPerMillion"),
    outputCostPerMillion: readNumber(value, "outputCostPerMillion"),
  };
}

function isUsageEvent(value: unknown): value is UsageEvent {
  if (!isRecord(value)) {
    return false;
  }

  try {
    readString(value, "id");
    readNullableString(value, "projectId");
    readNullableString(value, "taskId");
    readNullableString(value, "agentId");
    readString(value, "provider");
    readString(value, "model");
    readNumber(value, "inputTokens");
    readNumber(value, "outputTokens");
    readNumber(value, "totalTokens");
    readNumber(value, "estimatedCostUsd");
    readString(value, "createdAt");
  } catch {
    return false;
  }

  return typeof value.estimated === "boolean";
}

export function parseUsageEvents(value: unknown): UsageEvent[] {
  if (!isRecord(value) || !Array.isArray(value.events) || !value.events.every(isUsageEvent)) {
    throw new Error("Usage events response was invalid.");
  }
  return value.events;
}

export function formatEstimatedCost(value: number): string {
  return `$${value.toFixed(6)}`;
}

export async function fetchUsageSummary(signal?: AbortSignal): Promise<UsageSummary> {
  const response = await apiFetch("/api/usage", signal ? { signal } : undefined);
  if (!response.ok) {
    throw new Error(`Usage request failed with status ${response.status}.`);
  }
  return parseUsageSummary(await response.json());
}

export async function fetchUsageEvents(signal?: AbortSignal): Promise<UsageEvent[]> {
  const response = await apiFetch("/api/usage/events", signal ? { signal } : undefined);
  if (!response.ok) {
    throw new Error(`Usage events request failed with status ${response.status}.`);
  }
  return parseUsageEvents(await response.json());
}

export async function fetchProjectUsage(projectId: string, signal?: AbortSignal): Promise<UsageSummary> {
  const response = await apiFetch(`/api/projects/${encodeURIComponent(projectId)}/usage`, signal ? { signal } : undefined);
  if (!response.ok) {
    throw new Error(`Project usage request failed with status ${response.status}.`);
  }
  return parseUsageSummary(await response.json());
}
