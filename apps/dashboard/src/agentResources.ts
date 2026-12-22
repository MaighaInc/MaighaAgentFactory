import { apiFetch } from "./auth";
export interface AgentResourceAllocationRecord {
  id: string;
  projectId: string;
  taskId: string;
  startedAt: string;
}

export interface AgentResourceRecord {
  agentId: string;
  name: string;
  status: "idle" | "busy";
  activeCount: number;
  completedCount: number;
  allocations: AgentResourceAllocationRecord[];
}

function parseAllocation(value: unknown): AgentResourceAllocationRecord {
  if (typeof value !== "object" || value === null) {
    throw new Error("Agent resource response was invalid.");
  }
  const record = value as Record<string, unknown>;
  if (
    typeof record.id !== "string" ||
    record.id === "" ||
    typeof record.projectId !== "string" ||
    record.projectId === "" ||
    typeof record.taskId !== "string" ||
    record.taskId === "" ||
    typeof record.startedAt !== "string" ||
    record.startedAt === ""
  ) {
    throw new Error("Agent resource response was invalid.");
  }
  return {
    id: record.id,
    projectId: record.projectId,
    taskId: record.taskId,
    startedAt: record.startedAt,
  };
}

export function parseAgentResource(value: unknown): AgentResourceRecord {
  if (typeof value !== "object" || value === null) {
    throw new Error("Agent resource response was invalid.");
  }
  const record = value as Record<string, unknown>;
  if (
    typeof record.agentId !== "string" ||
    record.agentId === "" ||
    typeof record.name !== "string" ||
    record.name === "" ||
    (record.status !== "idle" && record.status !== "busy") ||
    typeof record.activeCount !== "number" ||
    !Number.isInteger(record.activeCount) ||
    record.activeCount < 0 ||
    typeof record.completedCount !== "number" ||
    !Number.isInteger(record.completedCount) ||
    record.completedCount < 0 ||
    !Array.isArray(record.allocations)
  ) {
    throw new Error("Agent resource response was invalid.");
  }
  return {
    agentId: record.agentId,
    name: record.name,
    status: record.status,
    activeCount: record.activeCount,
    completedCount: record.completedCount,
    allocations: record.allocations.map((item) => parseAllocation(item)),
  };
}

export function parseAgentResourceList(value: unknown): AgentResourceRecord[] {
  if (typeof value !== "object" || value === null) {
    throw new Error("Agent resource response was invalid.");
  }
  const record = value as Record<string, unknown>;
  if (!Array.isArray(record.agents)) {
    throw new Error("Agent resource response was invalid.");
  }
  return record.agents.map((item) => parseAgentResource(item));
}

export function formatAgentResourceStatus(status: "idle" | "busy"): string {
  return status === "busy" ? "Busy" : "Idle";
}

async function readErrorMessage(response: Response, fallback: string): Promise<string> {
  try {
    const body = (await response.json()) as { message?: unknown; error?: unknown };
    if (typeof body.message === "string" && body.message !== "") {
      return body.message;
    }
    if (typeof body.error === "string" && body.error !== "") {
      return body.error;
    }
  } catch {
    return fallback;
  }
  return fallback;
}

export async function fetchAgentResources(): Promise<AgentResourceRecord[]> {
  const response = await apiFetch("/api/agents/resources");
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Agent resource list failed with status ${response.status}.`));
  }
  return parseAgentResourceList(await response.json());
}

export async function fetchAgentResource(agentId: string): Promise<AgentResourceRecord> {
  const response = await apiFetch(`/api/agents/${encodeURIComponent(agentId)}/resources`);
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Agent resource read failed with status ${response.status}.`));
  }
  return parseAgentResource(await response.json());
}
