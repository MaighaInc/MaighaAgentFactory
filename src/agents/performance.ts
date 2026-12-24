import type { AgentRunRecord, ProjectStore } from "../projects/store.js";
import { findRegisteredAgent, listRegisteredAgents } from "./registry.js";

export interface AgentPerformanceMetrics {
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

export interface AgentPerformanceFilter {
  projectId?: string;
  projectIds?: string[];
  taskId?: string;
}

const agentRunIds: Record<string, readonly string[]> = {
  architect: ["architect"],
  developer: ["developer"],
  qa: ["qa", "qa-execute", "qa-report", "qa-repair"],
  devops: ["devops", "docker-build", "docker-start", "docker-compose-start", "docker-health", "docker-logs"],
};

function belongsToAgent(agentId: string, runAgentId: string): boolean {
  return (agentRunIds[agentId] ?? [agentId]).includes(runAgentId);
}

function summarizeAgent(
  projects: ProjectStore,
  agentId: string,
  name: string,
  runs: AgentRunRecord[],
  filter: AgentPerformanceFilter,
): AgentPerformanceMetrics {
  const matching = runs.filter((run) => {
    if (!belongsToAgent(agentId, run.agentId)) {
      return false;
    }
    if (filter.projectId !== undefined && run.projectId !== filter.projectId) {
      return false;
    }
    if (filter.projectIds !== undefined && !filter.projectIds.includes(run.projectId)) {
      return false;
    }
    if (filter.taskId !== undefined && run.taskId !== filter.taskId) {
      return false;
    }
    return true;
  });
  const succeededCount = matching.filter((run) => run.status === "succeeded").length;
  const failedCount = matching.filter((run) => run.status === "failed").length;
  const totalDurationMs = matching.reduce((sum, run) => sum + (run.result.durationMs ?? 0), 0);
  const last = matching.at(-1);
  const usage = projects.summarizeLlmUsage({
    agentId,
    ...(filter.projectId === undefined ? {} : { projectId: filter.projectId }),
    ...(filter.projectIds === undefined ? {} : { projectIds: filter.projectIds }),
    ...(filter.taskId === undefined ? {} : { taskId: filter.taskId }),
  });

  return {
    agentId,
    name,
    runCount: matching.length,
    succeededCount,
    failedCount,
    successRate: matching.length === 0 ? 0 : Math.round((succeededCount / matching.length) * 10000) / 10000,
    totalDurationMs,
    averageDurationMs: matching.length === 0 ? 0 : Math.round(totalDurationMs / matching.length),
    projectCount: new Set(matching.map((run) => run.projectId)).size,
    taskCount: new Set(matching.map((run) => run.taskId)).size,
    totalTokens: usage.totalTokens,
    estimatedCostUsd: usage.estimatedCostUsd,
    lastRunAt: last?.createdAt ?? null,
    lastStatus: last?.status ?? null,
  };
}

export function listAgentPerformance(
  projects: ProjectStore,
  filter: AgentPerformanceFilter = {},
): AgentPerformanceMetrics[] {
  const runs = projects.listAllAgentRuns();
  return listRegisteredAgents().map((agent) => summarizeAgent(projects, agent.id, agent.name, runs, filter));
}

export function getAgentPerformance(
  projects: ProjectStore,
  agentId: string,
  filter: AgentPerformanceFilter = {},
): AgentPerformanceMetrics | undefined {
  const agent = findRegisteredAgent(agentId);
  if (!agent) {
    return undefined;
  }
  return listAgentPerformance(projects, filter).find((item) => item.agentId === agent.id);
}
