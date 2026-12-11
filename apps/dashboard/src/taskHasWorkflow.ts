import { parseTask, type TaskRecord } from "./tasks";
import { parseWorkflow, type WorkflowRecord } from "./workflows";

export interface TaskHasWorkflowView {
  hasWorkflow: boolean;
  status: string;
  title: string;
  projectId: string;
  taskId: string;
  workflowId: string | null;
  state: string | null;
  approvalStatus: string | null;
}

export function toTaskHasWorkflowView(task: TaskRecord, workflow: WorkflowRecord | null): TaskHasWorkflowView {
  return {
    hasWorkflow: workflow !== null,
    status: task.status,
    title: task.title,
    projectId: task.projectId,
    taskId: task.id,
    workflowId: workflow ? workflow.id : null,
    state: workflow ? workflow.state : null,
    approvalStatus: workflow ? workflow.approvalStatus : null,
  };
}

export function parseTaskHasWorkflowView(taskValue: unknown, workflowValue: unknown): TaskHasWorkflowView {
  const task = parseTask(taskValue);
  const workflow = workflowValue === null ? null : parseWorkflow(workflowValue);
  return toTaskHasWorkflowView(task, workflow);
}

export function formatTaskHasWorkflow(hasWorkflow: boolean): string {
  return hasWorkflow ? "Yes" : "No";
}

export function formatTaskHasWorkflowStatus(status: string): string {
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

export function formatTaskHasWorkflowApproval(status: string | null): string {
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

export function formatTaskHasWorkflowState(state: string | null): string {
  return state ?? "No workflow";
}
