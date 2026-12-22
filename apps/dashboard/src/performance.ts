import { apiFetch } from "./auth";
export interface AgentPerformance {
  agentId: string;
  name: string;
  runCount: number;
  succeededCount: number;
  failedCount: number;
  successRate: number;
  totalDurationMs: number;
  averageDurationMs: number;
  projectCount: number;
  taskCount: number;
  totalTokens: number;
  estimatedCostUsd: number;
  lastRunAt: string | null;
  lastStatus: "succeeded" | "failed" | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readString(record: Record<string, unknown>, key: string): string {
  const value = record[key];
  if (typeof value !== "string" || value === "") {
    throw new Error("Performance response was invalid.");
  }
  return value;
}

function readNumber(record: Record<string, unknown>, key: string): number {
  const value = record[key];
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new Error("Performance response was invalid.");
  }
  return value;
}

function isAgentPerformance(value: unknown): value is AgentPerformance {
  if (!isRecord(value)) {
    return false;
  }

  try {
    readString(value, "agentId");
    readString(value, "name");
    readNumber(value, "runCount");
    readNumber(value, "succeededCount");
    readNumber(value, "failedCount");
    readNumber(value, "successRate");
    readNumber(value, "totalDurationMs");
    readNumber(value, "averageDurationMs");
    readNumber(value, "projectCount");
    readNumber(value, "taskCount");
    readNumber(value, "totalTokens");
    readNumber(value, "estimatedCostUsd");
  } catch {
    return false;
  }

  const lastRunAt = value.lastRunAt;
  const lastStatus = value.lastStatus;
  const validLastRun = lastRunAt === null || typeof lastRunAt === "string";
  const validLastStatus = lastStatus === null || lastStatus === "succeeded" || lastStatus === "failed";
  return validLastRun && validLastStatus;
}

export function parseAgentPerformance(value: unknown): AgentPerformance {
  if (!isAgentPerformance(value)) {
    throw new Error("Performance response was invalid.");
  }
  return value;
}

export function parseAgentPerformanceList(value: unknown): AgentPerformance[] {
  if (!isRecord(value) || !Array.isArray(value.agents) || !value.agents.every(isAgentPerformance)) {
    throw new Error("Performance response was invalid.");
  }
  return value.agents;
}

export function formatSuccessRate(value: number): string {
  return `${Math.round(value * 10000) / 100}%`;
}

async function readPerformanceList(path: string, signal?: AbortSignal): Promise<AgentPerformance[]> {
  const response = await apiFetch(path, signal ? { signal } : undefined);
  if (!response.ok) {
    throw new Error(`Performance request failed with status ${response.status}.`);
  }
  return parseAgentPerformanceList(await response.json());
}

export async function fetchAgentPerformanceList(signal?: AbortSignal): Promise<AgentPerformance[]> {
  return readPerformanceList("/api/agents/performance", signal);
}

export async function fetchAgentPerformance(agentId: string, signal?: AbortSignal): Promise<AgentPerformance> {
  const response = await apiFetch(`/api/agents/${encodeURIComponent(agentId)}/performance`, signal ? { signal } : undefined);
  if (!response.ok) {
    throw new Error(`Agent performance request failed with status ${response.status}.`);
  }
  return parseAgentPerformance(await response.json());
}

export async function fetchProjectPerformance(projectId: string, signal?: AbortSignal): Promise<AgentPerformance[]> {
  return readPerformanceList(`/api/projects/${encodeURIComponent(projectId)}/performance`, signal);
}

export async function fetchTaskPerformance(
  projectId: string,
  taskId: string,
  signal?: AbortSignal,
): Promise<AgentPerformance[]> {
  return readPerformanceList(
    `/api/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}/performance`,
    signal,
  );
}
