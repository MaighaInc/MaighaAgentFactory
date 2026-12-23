import { apiFetch } from "./auth";
export interface HealthResponse {
  status: "ok";
  service: string;
  factoryName: string;
  time: string;
}

export function parseHealthResponse(value: unknown): HealthResponse {
  if (typeof value !== "object" || value === null) {
    throw new Error("Health response was not an object.");
  }

  const record = value as Record<string, unknown>;
  if (record.status !== "ok") {
    throw new Error("Health response did not report ok.");
  }
  if (typeof record.service !== "string" || record.service === "") {
    throw new Error("Health response is missing the service name.");
  }
  if (typeof record.factoryName !== "string" || record.factoryName === "") {
    throw new Error("Health response is missing the factory name.");
  }
  if (typeof record.time !== "string" || Number.isNaN(Date.parse(record.time))) {
    throw new Error("Health response is missing a valid time.");
  }

  return {
    status: "ok",
    service: record.service,
    factoryName: record.factoryName,
    time: record.time,
  };
}

export async function fetchHealth(signal?: AbortSignal): Promise<HealthResponse> {
  const response = await apiFetch("/api/health", signal ? { signal } : undefined);
  if (!response.ok) {
    throw new Error(`Health request failed with status ${response.status}.`);
  }

  return parseHealthResponse(await response.json());
}
