import { parseTask, type TaskRecord } from "./tasks";
import { parseWorkflow, type WorkflowRecord } from "./workflows";

export interface TaskUpdatedView {
  updatedAt: string;
  createdAt: string;
  status: string;
  title: string;
  projectId: string;
  taskId: string;
  workflowId: string | null;
  state: string | null;
  approvalStatus: string | null;
}

export function toTaskUpdatedView(task: TaskRecord, workflow: WorkflowRecord | null): TaskUpdatedView {
  return {
    updatedAt: task.updatedAt,
    createdAt: task.createdAt,
    status: task.status,
    title: task.title,
    projectId: task.projectId,
    taskId: task.id,
    workflowId: workflow ? workflow.id : null,
    state: workflow ? workflow.state : null,
    approvalStatus: workflow ? workflow.approvalStatus : null,
  };
}

export function parseTaskUpdatedView(taskValue: unknown, workflowValue: unknown): TaskUpdatedView {
  const task = parseTask(taskValue);
  const workflow = workflowValue === null ? null : parseWorkflow(workflowValue);
  return toTaskUpdatedView(task, workflow);
}

export function formatTaskUpdatedTime(value: string): string {
  const parsed = Date.parse(value);
  if (Number.isNaN(parsed)) {
    return value;
  }
  return new Date(parsed).toISOString();
}

export function formatTaskUpdatedStatus(status: string): string {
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

export function formatTaskUpdatedApproval(status: string | null): string {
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

export function formatTaskUpdatedState(state: string | null): string {
  return state ?? "No workflow";
}
