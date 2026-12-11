import { parseTask, type TaskRecord } from "./tasks";
import { createTaskWorkflow, parseWorkflow, type WorkflowRecord } from "./workflows";

export interface TaskCreateView {
  canCreate: boolean | null;
  reason: string | null;
  hasWorkflow: boolean | null;
  approvalStatus: string | null;
  status: string;
  state: string | null;
  title: string;
  projectId: string;
  taskId: string;
  workflowId: string | null;
}

export function toTaskCreateView(task: TaskRecord, workflow: WorkflowRecord | null): TaskCreateView {
  return {
    canCreate: workflow ? false : true,
    reason: workflow ? "Workflow already exists" : "Ready to create",
    hasWorkflow: workflow ? true : false,
    approvalStatus: workflow ? workflow.approvalStatus : null,
    status: task.status,
    state: workflow ? workflow.state : null,
    title: task.title,
    projectId: task.projectId,
    taskId: task.id,
    workflowId: workflow ? workflow.id : null,
  };
}

export function parseTaskCreateView(taskValue: unknown, workflowValue: unknown): TaskCreateView {
  const task = parseTask(taskValue);
  const workflow = workflowValue === null ? null : parseWorkflow(workflowValue);
  return toTaskCreateView(task, workflow);
}

export function formatTaskCreateFlag(value: boolean | null): string {
  if (value === null) {
    return "None";
  }
  return value ? "Yes" : "No";
}

export function formatTaskCreateLabel(value: string | null): string {
  return value ?? "None";
}

export function formatTaskCreateApproval(status: string | null): string {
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

export function formatTaskCreateTaskStatus(status: string): string {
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

export function formatTaskCreateWorkflowState(state: string | null): string {
  return state ?? "No workflow";
}

export async function createSelectedTaskWorkflow(projectId: string, taskId: string): Promise<WorkflowRecord> {
  return createTaskWorkflow(projectId, taskId);
}
