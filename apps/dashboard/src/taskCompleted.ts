import { parseTask, type TaskRecord } from "./tasks";
import { parseWorkflow, type WorkflowRecord } from "./workflows";
import { isWorkflowCompleted } from "./workflowCompleted";

export interface TaskCompletedView {
  completed: boolean;
  humanInterventionRequired: boolean;
  timedOut: boolean;
  approvalStatus: string | null;
  status: string;
  state: string | null;
  title: string;
  projectId: string;
  taskId: string;
  workflowId: string | null;
}

export function toTaskCompletedView(task: TaskRecord, workflow: WorkflowRecord | null): TaskCompletedView {
  return {
    completed: workflow ? isWorkflowCompleted(workflow.state) : false,
    humanInterventionRequired: workflow ? workflow.humanInterventionRequired : false,
    timedOut: workflow ? workflow.timedOut : false,
    approvalStatus: workflow ? workflow.approvalStatus : null,
    status: task.status,
    state: workflow ? workflow.state : null,
    title: task.title,
    projectId: task.projectId,
    taskId: task.id,
    workflowId: workflow ? workflow.id : null,
  };
}

export function parseTaskCompletedView(taskValue: unknown, workflowValue: unknown): TaskCompletedView {
  const task = parseTask(taskValue);
  const workflow = workflowValue === null ? null : parseWorkflow(workflowValue);
  return toTaskCompletedView(task, workflow);
}

export function formatTaskCompleted(completed: boolean): string {
  return completed ? "Yes" : "No";
}

export function formatTaskCompletedStateLabel(completed: boolean): string {
  return completed ? "Completed" : "Not completed";
}

export function formatTaskCompletedFlag(value: boolean): string {
  return value ? "Yes" : "No";
}

export function formatTaskCompletedStatus(status: string | null): string {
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

export function formatTaskCompletedTaskStatus(status: string): string {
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

export function formatTaskCompletedWorkflowState(state: string | null): string {
  return state ?? "No workflow";
}
