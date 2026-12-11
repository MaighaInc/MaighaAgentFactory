import { parseTask, type TaskRecord } from "./tasks";
import { parseWorkflow, type WorkflowRecord } from "./workflows";

export interface TaskStatusView {
  status: string;
  title: string;
  description: string;
  projectId: string;
  taskId: string;
  workflowId: string | null;
  state: string | null;
  approvalStatus: string | null;
}

export function toTaskStatusView(task: TaskRecord, workflow: WorkflowRecord | null): TaskStatusView {
  return {
    status: task.status,
    title: task.title,
    description: task.description,
    projectId: task.projectId,
    taskId: task.id,
    workflowId: workflow ? workflow.id : null,
    state: workflow ? workflow.state : null,
    approvalStatus: workflow ? workflow.approvalStatus : null,
  };
}

export function parseTaskStatusView(taskValue: unknown, workflowValue: unknown): TaskStatusView {
  const task = parseTask(taskValue);
  const workflow = workflowValue === null ? null : parseWorkflow(workflowValue);
  return toTaskStatusView(task, workflow);
}

export function formatTaskStatusLabel(status: string): string {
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

export function formatTaskStatusApproval(status: string | null): string {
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

export function formatTaskStatusState(state: string | null): string {
  return state ?? "No workflow";
}

export function formatTaskStatusDescription(description: string): string {
  return description === "" ? "No description" : description;
}
