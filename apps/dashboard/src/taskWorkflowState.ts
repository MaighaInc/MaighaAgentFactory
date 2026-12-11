import { parseTask, type TaskRecord } from "./tasks";
import { parseWorkflow, workflowProgress, type WorkflowRecord } from "./workflows";

export interface TaskWorkflowStateView {
  state: string | null;
  step: number | null;
  totalSteps: number | null;
  status: string;
  title: string;
  projectId: string;
  taskId: string;
  workflowId: string | null;
  approvalStatus: string | null;
}

export function toTaskWorkflowStateView(task: TaskRecord, workflow: WorkflowRecord | null): TaskWorkflowStateView {
  const progress = workflow ? workflowProgress(workflow.state) : null;
  return {
    state: workflow ? workflow.state : null,
    step: progress ? progress.currentIndex + 1 : null,
    totalSteps: progress ? progress.total : null,
    status: task.status,
    title: task.title,
    projectId: task.projectId,
    taskId: task.id,
    workflowId: workflow ? workflow.id : null,
    approvalStatus: workflow ? workflow.approvalStatus : null,
  };
}

export function parseTaskWorkflowStateView(taskValue: unknown, workflowValue: unknown): TaskWorkflowStateView {
  const task = parseTask(taskValue);
  const workflow = workflowValue === null ? null : parseWorkflow(workflowValue);
  return toTaskWorkflowStateView(task, workflow);
}

export function formatTaskWorkflowState(state: string | null): string {
  return state ?? "No workflow";
}

export function formatTaskWorkflowStateStep(step: number | null, totalSteps: number | null): string {
  if (step === null || totalSteps === null) {
    return "None";
  }
  return `${step} of ${totalSteps}`;
}

export function formatTaskWorkflowStateStatus(status: string): string {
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

export function formatTaskWorkflowStateApproval(status: string | null): string {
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
