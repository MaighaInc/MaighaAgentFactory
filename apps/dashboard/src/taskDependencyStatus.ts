import { apiFetch } from "./auth";
import { parseTask, type TaskRecord } from "./tasks";
import { parseWorkflow, type WorkflowRecord } from "./workflows";
import {
  formatWorkflowCanAdvance,
  formatWorkflowDependencyState,
  parseWorkflowDependencies,
  type WorkflowDependencyStatus,
} from "./workflowDependencies";

export interface TaskDependencyStatusView {
  dependsOn: string | null;
  nextState: string | null;
  canAdvance: string | null;
  approvalStatus: string | null;
  status: string;
  state: string | null;
  title: string;
  projectId: string;
  taskId: string;
  workflowId: string | null;
}

export function toTaskDependencyStatusView(
  task: TaskRecord,
  workflow: WorkflowRecord | null,
  dependencies: WorkflowDependencyStatus | null,
): TaskDependencyStatusView {
  return {
    dependsOn: dependencies ? formatWorkflowDependencyState(dependencies.dependsOn) : null,
    nextState: dependencies ? formatWorkflowDependencyState(dependencies.nextState) : null,
    canAdvance: dependencies ? formatWorkflowCanAdvance(dependencies.nextState) : null,
    approvalStatus: workflow ? workflow.approvalStatus : null,
    status: task.status,
    state: dependencies ? dependencies.state : workflow ? workflow.state : null,
    title: task.title,
    projectId: task.projectId,
    taskId: task.id,
    workflowId: workflow ? workflow.id : null,
  };
}

export function parseTaskDependencyStatusView(
  taskValue: unknown,
  workflowValue: unknown,
  dependencyValue: unknown,
): TaskDependencyStatusView {
  const task = parseTask(taskValue);
  const workflow = workflowValue === null ? null : parseWorkflow(workflowValue);
  const dependencies = dependencyValue === null ? null : parseWorkflowDependencies(dependencyValue);
  return toTaskDependencyStatusView(task, workflow, dependencies);
}

export function formatTaskDependencyStatusLabel(value: string | null): string {
  return value ?? "None";
}

export function formatTaskDependencyStatusApproval(status: string | null): string {
  if (status === "pending") {
    return "Pending";
  }
  if (status === "approved") {
    return "Approved";
  }
  if (status === "rejected") {
    return "Rejected";
  }
  if (status === null) {
    return "None";
  }
  return "Not requested";
}

export function formatTaskDependencyStatusTaskStatus(status: string): string {
  if (status === "in_progress") {
    return "In progress";
  }
  if (status === "blocked") {
    return "Blocked";
  }
  if (status === "done") {
    return "Done";
  }
  return "Pending";
}

export function formatTaskDependencyStatusWorkflowState(state: string | null): string {
  return state ?? "No workflow";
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

export async function fetchTaskDependencyStatusView(
  task: TaskRecord,
  workflow: WorkflowRecord | null,
): Promise<TaskDependencyStatusView> {
  if (!workflow) {
    return toTaskDependencyStatusView(task, null, null);
  }
  const response = await apiFetch(`/api/workflows/${encodeURIComponent(workflow.id)}/dependencies`);
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Task dependency status failed with status ${response.status}.`));
  }
  return toTaskDependencyStatusView(task, workflow, parseWorkflowDependencies(await response.json()));
}
