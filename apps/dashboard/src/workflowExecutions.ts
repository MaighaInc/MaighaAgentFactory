import { apiFetch } from "./auth";
import { fetchWorkflowById } from "./liveWorkflowStatus";
import type { WorkflowRecord } from "./workflows";

export const WORKFLOW_EXECUTIONS_POLL_MS = 1000;

export interface WorkflowExecutionRecord {
  workflowId: string;
  projectId: string;
  taskId: string;
  state: string;
}

export function parseWorkflowExecutions(value: unknown): string[] {
  if (typeof value !== "object" || value === null) {
    throw new Error("Workflow executions response was invalid.");
  }
  const workflowIds = (value as { workflowIds?: unknown }).workflowIds;
  if (!Array.isArray(workflowIds) || !workflowIds.every((item) => typeof item === "string" && item !== "")) {
    throw new Error("Workflow executions response was invalid.");
  }
  return workflowIds;
}

export function toWorkflowExecution(workflow: WorkflowRecord): WorkflowExecutionRecord {
  return {
    workflowId: workflow.id,
    projectId: workflow.projectId,
    taskId: workflow.taskId,
    state: workflow.state,
  };
}

export function formatRunningExecutionCount(count: number): string {
  if (count === 0) {
    return "No workflow executions are running.";
  }
  if (count === 1) {
    return "1 workflow execution is running.";
  }
  return `${count} workflow executions are running.`;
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

export async function fetchWorkflowExecutions(): Promise<WorkflowExecutionRecord[]> {
  const response = await apiFetch("/api/workflows/executions");
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Workflow executions failed with status ${response.status}.`));
  }
  const workflowIds = parseWorkflowExecutions(await response.json());
  const executions: WorkflowExecutionRecord[] = [];
  for (const workflowId of workflowIds) {
    const workflow = await fetchWorkflowById(workflowId);
    if (workflow) {
      executions.push(toWorkflowExecution(workflow));
    } else {
      executions.push({
        workflowId,
        projectId: "Unavailable",
        taskId: "Unavailable",
        state: "Unavailable",
      });
    }
  }
  return executions;
}
