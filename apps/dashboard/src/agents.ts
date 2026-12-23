import { apiFetch } from "./auth";
export interface RegisteredAgent {
  id: string;
  name: string;
  stage: string;
  responsibility: string;
}

export interface AgentRunSummary {
  id: string;
  agentId: string;
  status: string;
  createdAt: string;
}

function isRegisteredAgent(value: unknown): value is RegisteredAgent {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const record = value as Record<string, unknown>;
  return (
    typeof record.id === "string" &&
    record.id !== "" &&
    typeof record.name === "string" &&
    typeof record.stage === "string" &&
    typeof record.responsibility === "string"
  );
}

function isAgentRunSummary(value: unknown): value is AgentRunSummary {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const record = value as Record<string, unknown>;
  return (
    typeof record.id === "string" &&
    typeof record.agentId === "string" &&
    typeof record.status === "string" &&
    typeof record.createdAt === "string"
  );
}

export function parseAgentList(value: unknown): RegisteredAgent[] {
  if (typeof value !== "object" || value === null) {
    throw new Error("Agent list response was invalid.");
  }

  const agents = (value as { agents?: unknown }).agents;
  if (!Array.isArray(agents) || !agents.every(isRegisteredAgent)) {
    throw new Error("Agent list response was invalid.");
  }

  return agents;
}

export function parseAgent(value: unknown): RegisteredAgent {
  if (!isRegisteredAgent(value)) {
    throw new Error("Agent response was invalid.");
  }
  return value;
}

export function parseAgentRuns(value: unknown): AgentRunSummary[] {
  if (typeof value !== "object" || value === null) {
    throw new Error("Agent run response was invalid.");
  }

  const runs = (value as { runs?: unknown }).runs;
  if (!Array.isArray(runs) || !runs.every(isAgentRunSummary)) {
    throw new Error("Agent run response was invalid.");
  }

  return runs;
}

export function latestAgentStatus(runs: AgentRunSummary[], agentId: string): string {
  const latest = [...runs].reverse().find((run) => run.agentId === agentId);
  return latest?.status ?? "idle";
}

async function readErrorMessage(response: Response, fallback: string): Promise<string> {
  try {
    const body = (await response.json()) as { message?: unknown };
    if (typeof body.message === "string" && body.message !== "") {
      return body.message;
    }
  } catch {
    return fallback;
  }
  return fallback;
}

export async function fetchAgents(): Promise<RegisteredAgent[]> {
  const response = await apiFetch("/api/agents");
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Agent list failed with status ${response.status}.`));
  }
  return parseAgentList(await response.json());
}

export async function fetchAgent(id: string): Promise<RegisteredAgent> {
  const response = await apiFetch(`/api/agents/${encodeURIComponent(id)}`);
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Agent detail failed with status ${response.status}.`));
  }
  return parseAgent(await response.json());
}

export async function fetchTaskAgentRuns(projectId: string, taskId: string): Promise<AgentRunSummary[]> {
  const response = await apiFetch(
    `/api/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}/architect`,
  );
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Agent runs failed with status ${response.status}.`));
  }
  return parseAgentRuns(await response.json());
}
