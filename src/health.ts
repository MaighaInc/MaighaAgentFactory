export interface HealthResponse {
  status: "ok";
  service: "maigha-agent-factory";
  factoryName: string;
  time: string;
}

export function buildHealthResponse(factoryName: string, now: Date = new Date()): HealthResponse {
  return {
    status: "ok",
    service: "maigha-agent-factory",
    factoryName,
    time: now.toISOString(),
  };
}
