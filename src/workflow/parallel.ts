const runningWorkflows = new Set<string>();

export function listRunningWorkflows(): string[] {
  return [...runningWorkflows];
}

export function beginWorkflowExecution(workflowIds: string[]): boolean {
  if (workflowIds.some((workflowId) => runningWorkflows.has(workflowId))) {
    return false;
  }
  for (const workflowId of workflowIds) {
    runningWorkflows.add(workflowId);
  }
  return true;
}

export function endWorkflowExecution(workflowIds: string[]): void {
  for (const workflowId of workflowIds) {
    runningWorkflows.delete(workflowId);
  }
}

export function parseWorkflowIds(body: unknown): string[] | undefined {
  if (typeof body !== "object" || body === null || !("workflowIds" in body)) {
    return undefined;
  }
  const workflowIds = (body as { workflowIds: unknown }).workflowIds;
  if (!Array.isArray(workflowIds) || workflowIds.length === 0) {
    return undefined;
  }
  if (workflowIds.some((workflowId) => typeof workflowId !== "string" || workflowId.trim() === "")) {
    return undefined;
  }
  const ids = workflowIds.map((workflowId) => (workflowId as string).trim());
  if (new Set(ids).size !== ids.length) {
    return undefined;
  }
  return ids;
}
