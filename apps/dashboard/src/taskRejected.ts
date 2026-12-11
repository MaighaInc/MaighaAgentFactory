import { parseTask, type TaskRecord } from "./tasks";
import { parseWorkflow, type WorkflowRecord } from "./workflows";

export interface TaskRejectedView {
  rejected: boolean;
  approvalStatus: string | null;
  status: string;
  state: string | null;
  title: string;
  projectId: string;
  taskId: string;
  workflowId: string | null;
}

export function isTaskRejected(approvalStatus: string | null): boolean {
  return approvalStatus === "rejected";
}

export function toTaskRejectedView(task: TaskRecord, workflow: WorkflowRecord | null): TaskRejectedView {
  const approvalStatus = workflow ? workflow.approvalStatus : null;
  return {
    rejected: isTaskRejected(approvalStatus),
    approvalStatus,
    status: task.status,
    state: workflow ? workflow.state : null,
    title: task.title,
    projectId: task.projectId,
    taskId: task.id,
    workflowId: workflow ? workflow.id : null,
  };
}

export function parseTaskRejectedView(taskValue: unknown, workflowValue: unknown): TaskRejectedView {
  const task = parseTask(taskValue);
  const workflow = workflowValue === null ? null : parseWorkflow(workflowValue);
  return toTaskRejectedView(task, workflow);
}

export function formatTaskRejected(rejected: boolean): string {
  return rejected ? "Yes" : "No";
}

export function formatTaskRejectedStatus(status: string | null): string {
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

export function formatTaskRejectedTaskStatus(status: string): string {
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

export function formatTaskRejectedState(state: string | null): string {
  return state ?? "No workflow";
}
