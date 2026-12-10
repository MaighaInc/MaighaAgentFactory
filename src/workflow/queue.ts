import type { FactoryConfig } from "../config.js";
import type { ProjectStore, WorkflowQueueRecord } from "../projects/store.js";
import { executeWorkflow } from "./execute.js";
import { beginWorkflowExecution, endWorkflowExecution, workflowExecutionBlock } from "./parallel.js";

let processing = false;

export function parseQueueWorkflowIds(body: unknown): string[] | undefined {
  if (typeof body !== "object" || body === null) {
    return undefined;
  }
  const record = body as { workflowId?: unknown; workflowIds?: unknown };
  const raw = record.workflowIds ?? (typeof record.workflowId === "string" ? [record.workflowId] : undefined);
  if (!Array.isArray(raw) || raw.length === 0) {
    return undefined;
  }
  if (raw.some((workflowId) => typeof workflowId !== "string" || workflowId.trim() === "")) {
    return undefined;
  }
  const ids = raw.map((workflowId) => (workflowId as string).trim());
  if (new Set(ids).size !== ids.length) {
    return undefined;
  }
  return ids;
}

export function parseQueueProcessAll(body: unknown): boolean {
  return typeof body === "object" && body !== null && (body as { all?: unknown }).all === true;
}

export async function processWorkflowQueue(
  projects: ProjectStore,
  config: FactoryConfig,
  all: boolean,
): Promise<
  | { blocked: "processing" | "execution_in_progress" | "limit_reached"; processed: WorkflowQueueRecord[] }
  | { blocked: null; processed: WorkflowQueueRecord[] }
> {
  if (processing || projects.hasRunningWorkflowQueueItem()) {
    return { blocked: "processing", processed: [] };
  }

  processing = true;
  const processed: WorkflowQueueRecord[] = [];
  try {
    while (true) {
      const next = projects.getNextQueuedWorkflow();
      if (!next) {
        return { blocked: null, processed };
      }

      const block = workflowExecutionBlock([next.workflowId], config.maxConcurrentWorkflows);
      if (block === "limit_reached") {
        return { blocked: "limit_reached", processed };
      }
      const running = projects.markWorkflowQueueRunning(next.id) ?? next;
      if (!beginWorkflowExecution([running.workflowId], config.maxConcurrentWorkflows)) {
        projects.markWorkflowQueueQueued(running.id);
        return { blocked: "execution_in_progress", processed };
      }

      try {
        const result = await executeWorkflow(projects, config, running.workflowId);
        const finished = projects.finishWorkflowQueueItem(
          running.id,
          !result || result.status === "failed" ? "failed" : "completed",
          result?.status ?? null,
          !result ? "Workflow was not found." : result.error,
        );
        if (finished) {
          processed.push(finished);
        }
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "Workflow execution failed.";
        const finished = projects.finishWorkflowQueueItem(running.id, "failed", null, message);
        if (finished) {
          processed.push(finished);
        }
      } finally {
        endWorkflowExecution([running.workflowId]);
      }

      if (!all) {
        return { blocked: null, processed };
      }
    }
  } finally {
    processing = false;
  }
}
