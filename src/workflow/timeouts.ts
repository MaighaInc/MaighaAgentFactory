export interface WorkflowTimeoutStatus {
  timedOut: boolean;
  elapsedMs: number;
  timeoutMs: number;
}

export function workflowTimeoutStatus(
  stageStartedAt: string,
  nowMs: number,
  timeoutMs: number,
): WorkflowTimeoutStatus {
  const started = Date.parse(stageStartedAt);
  const elapsedMs = Number.isFinite(started) ? Math.max(0, nowMs - started) : 0;
  return {
    timedOut: elapsedMs >= timeoutMs,
    elapsedMs,
    timeoutMs,
  };
}
