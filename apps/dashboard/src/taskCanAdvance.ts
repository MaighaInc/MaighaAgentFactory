import { parseTask, type TaskRecord } from "./tasks";
import { parseWorkflow, type WorkflowRecord, type WorkflowState } from "./workflows";

export type TaskCanAdvanceReason = "ready" | "completed" | "timed_out" | "approval_required" | "missing";

export interface TaskCanAdvanceView {
  canAdvance: boolean;
  reason: TaskCanAdvanceReason;
  nextState: string | null;
  approvalStatus: string | null;
  status: string;
  state: string | null;
  title: string;
  projectId: string;
  taskId: string;
  workflowId: string | null;
}

const nextStates: Record<WorkflowState, WorkflowState | null> = {
  TASK_CREATED: "ARCHITECTURE",
  ARCHITECTURE: "DEVELOPMENT",
  DEVELOPMENT: "TESTING",
  TESTING: "DOCKER_BUILD",
  DOCKER_BUILD: "CONTAINER_TEST",
  CONTAINER_TEST: "HUMAN_APPROVAL",
  HUMAN_APPROVAL: "DEPLOYMENT",
  DEPLOYMENT: "COMPLETED",
  COMPLETED: null,
};

export function nextTaskWorkflowState(state: string | null): string | null {
  if (state === null || !(state in nextStates)) {
    return null;
  }
  return nextStates[state as WorkflowState];
}

export function taskCanAdvanceReason(
  state: string | null,
  approvalStatus: string | null,
  timedOut: boolean,
): TaskCanAdvanceReason {
  if (state === null) {
    return "missing";
  }
  const nextState = nextTaskWorkflowState(state);
  if (nextState === null || state === "COMPLETED") {
    return "completed";
  }
  if (timedOut) {
    return "timed_out";
  }
  if (state === "HUMAN_APPROVAL" && approvalStatus !== "approved") {
    return "approval_required";
  }
  return "ready";
}

export function toTaskCanAdvanceView(task: TaskRecord, workflow: WorkflowRecord | null): TaskCanAdvanceView {
  const state = workflow ? workflow.state : null;
  const approvalStatus = workflow ? workflow.approvalStatus : null;
  const reason = taskCanAdvanceReason(state, approvalStatus, workflow ? workflow.timedOut : false);
  return {
    canAdvance: reason === "ready",
    reason,
    nextState: nextTaskWorkflowState(state),
    approvalStatus,
    status: task.status,
    state,
    title: task.title,
    projectId: task.projectId,
    taskId: task.id,
    workflowId: workflow ? workflow.id : null,
  };
}

export function parseTaskCanAdvanceView(taskValue: unknown, workflowValue: unknown): TaskCanAdvanceView {
  const task = parseTask(taskValue);
  const workflow = workflowValue === null ? null : parseWorkflow(workflowValue);
  return toTaskCanAdvanceView(task, workflow);
}

export function formatTaskCanAdvance(canAdvance: boolean): string {
  return canAdvance ? "Yes" : "No";
}

export function formatTaskCanAdvanceStateLabel(canAdvance: boolean): string {
  return canAdvance ? "Can advance" : "Cannot advance";
}

export function formatTaskCanAdvanceNextState(state: string | null): string {
  return state ?? "None";
}

export function formatTaskCanAdvanceReason(reason: TaskCanAdvanceReason): string {
  if (reason === "completed") {
    return "Completed";
  }
  if (reason === "timed_out") {
    return "Stage timed out";
  }
  if (reason === "approval_required") {
    return "Approval required";
  }
  if (reason === "missing") {
    return "No workflow";
  }
  return "Ready to advance";
}

export function formatTaskCanAdvanceStatus(status: string | null): string {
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

export function formatTaskCanAdvanceTaskStatus(status: string): string {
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

export function formatTaskCanAdvanceWorkflowState(state: string | null): string {
  return state ?? "No workflow";
}
