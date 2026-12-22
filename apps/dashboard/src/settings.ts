import { apiFetch } from "./auth";
export interface FactorySettings {
  factoryName: string;
  llm: {
    provider: string;
    model: string;
    baseUrl: string | null;
    apiKeyConfigured: boolean;
    ready: boolean;
    timeoutMs: number;
    inputCostPerMillion: number;
    outputCostPerMillion: number;
  };
  execution: {
    workflowTimeoutMs: number;
    maxConcurrentWorkflows: number;
    runningWorkflows: number;
    availableWorkflows: number;
    maxWorkflowRetries: number;
    maxRepairCycles: number;
  };
  github: {
    owner: string;
    tokenConfigured: boolean;
  };
  ports: {
    api: number;
    generatedApp: number;
    staging: number;
  };
  docker: {
    registryConfigured: boolean;
    registry: string | null;
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readString(record: Record<string, unknown>, key: string): string {
  const value = record[key];
  if (typeof value !== "string" || value === "") {
    throw new Error("Settings response was invalid.");
  }
  return value;
}

function readNumber(record: Record<string, unknown>, key: string): number {
  const value = record[key];
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new Error("Settings response was invalid.");
  }
  return value;
}

function readBoolean(record: Record<string, unknown>, key: string): boolean {
  const value = record[key];
  if (typeof value !== "boolean") {
    throw new Error("Settings response was invalid.");
  }
  return value;
}

function readNullableString(record: Record<string, unknown>, key: string): string | null {
  const value = record[key];
  if (value === null) {
    return null;
  }
  if (typeof value !== "string") {
    throw new Error("Settings response was invalid.");
  }
  return value;
}

export function parseFactorySettings(value: unknown): FactorySettings {
  if (!isRecord(value) || !isRecord(value.llm) || !isRecord(value.execution) || !isRecord(value.github) || !isRecord(value.ports) || !isRecord(value.docker)) {
    throw new Error("Settings response was invalid.");
  }

  return {
    factoryName: readString(value, "factoryName"),
    llm: {
      provider: readString(value.llm, "provider"),
      model: readString(value.llm, "model"),
      baseUrl: readNullableString(value.llm, "baseUrl"),
      apiKeyConfigured: readBoolean(value.llm, "apiKeyConfigured"),
      ready: readBoolean(value.llm, "ready"),
      timeoutMs: readNumber(value.llm, "timeoutMs"),
      inputCostPerMillion: readNumber(value.llm, "inputCostPerMillion"),
      outputCostPerMillion: readNumber(value.llm, "outputCostPerMillion"),
    },
    execution: {
      workflowTimeoutMs: readNumber(value.execution, "workflowTimeoutMs"),
      maxConcurrentWorkflows: readNumber(value.execution, "maxConcurrentWorkflows"),
      runningWorkflows: readNumber(value.execution, "runningWorkflows"),
      availableWorkflows: readNumber(value.execution, "availableWorkflows"),
      maxWorkflowRetries: readNumber(value.execution, "maxWorkflowRetries"),
      maxRepairCycles: readNumber(value.execution, "maxRepairCycles"),
    },
    github: {
      owner: readString(value.github, "owner"),
      tokenConfigured: readBoolean(value.github, "tokenConfigured"),
    },
    ports: {
      api: readNumber(value.ports, "api"),
      generatedApp: readNumber(value.ports, "generatedApp"),
      staging: readNumber(value.ports, "staging"),
    },
    docker: {
      registryConfigured: readBoolean(value.docker, "registryConfigured"),
      registry: readNullableString(value.docker, "registry"),
    },
  };
}

export async function fetchFactorySettings(signal?: AbortSignal): Promise<FactorySettings> {
  const response = await apiFetch("/api/settings", signal ? { signal } : undefined);
  if (!response.ok) {
    throw new Error(`Settings request failed with status ${response.status}.`);
  }

  return parseFactorySettings(await response.json());
}
