import { parseTask, type TaskRecord } from "./tasks";
import { parseWorkflow, type WorkflowRecord } from "./workflows";

export interface TaskTitleStatus {
  title: string;
  status: string;
  projectId: string;
  taskId: string;
  workflowId: string | null;
  state: string | null;
  approvalStatus: string | null;
}

export function toTaskTitleStatus(task: TaskRecord, workflow: WorkflowRecord | null): TaskTitleStatus {
  return {
    title: task.title,
    status: task.status,
    projectId: task.projectId,
    taskId: task.id,
    workflowId: workflow ? workflow.id : null,
    state: workflow ? workflow.state : null,
    approvalStatus: workflow ? workflow.approvalStatus : null,
  };
}

export function parseTaskTitleStatus(taskValue: unknown, workflowValue: unknown): TaskTitleStatus {
  const task = parseTask(taskValue);
  const workflow = workflowValue === null ? null : parseWorkflow(workflowValue);
  return toTaskTitleStatus(task, workflow);
}

export function formatTaskTitleStatus(status: string): string {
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

export function formatTaskTitleApproval(status: string | null): string {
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

export function formatTaskTitleState(state: string | null): string {
  return state ?? "No workflow";
}
