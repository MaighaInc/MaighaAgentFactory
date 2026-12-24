import { withUsageContext } from "../llm/usage.js";
import type { ProjectStore } from "../projects/store.js";
import { findRegisteredAgent, listRegisteredAgents } from "./registry.js";

export interface AgentResourceState {
  agentId: string;
  name: string;
  status: "idle" | "busy";
  activeCount: number;
  completedCount: number;
  allocations: Array<{
    id: string;
    projectId: string;
    taskId: string;
    startedAt: string;
  }>;
}

export function listAgentResources(projects: ProjectStore, projectIds?: string[]): AgentResourceState[] {
  const active = projects.listActiveAgentResources();
  return listRegisteredAgents().map((agent) => {
    const allocations = active
      .filter((item) => item.agentId === agent.id && (projectIds === undefined || projectIds.includes(item.projectId)))
      .map((item) => ({
        id: item.id,
        projectId: item.projectId,
        taskId: item.taskId,
        startedAt: item.startedAt,
      }));
    return {
      agentId: agent.id,
      name: agent.name,
      status: allocations.length > 0 ? "busy" : "idle",
      activeCount: allocations.length,
      completedCount: projects.countCompletedAgentResources(agent.id),
      allocations,
    };
  });
}

export function getAgentResource(projects: ProjectStore, agentId: string, projectIds?: string[]): AgentResourceState | undefined {
  if (!findRegisteredAgent(agentId)) {
    return undefined;
  }
  return listAgentResources(projects, projectIds).find((agent) => agent.agentId === agentId);
}

export async function withAgentResource<T>(
  projects: ProjectStore,
  agentId: string,
  projectId: string,
  taskId: string,
  action: () => Promise<T>,
): Promise<T> {
  if (!findRegisteredAgent(agentId)) {
    throw new Error(`Agent "${agentId}" is not a managed resource.`);
  }
  const allocation = projects.allocateAgentResource(agentId, projectId, taskId);
  try {
    return await withUsageContext({ projectId, taskId, agentId }, action);
  } finally {
    projects.releaseAgentResource(allocation.id);
  }
}
