import { parseTask, type TaskRecord } from "./tasks";
import { parseWorkflow, type WorkflowRecord } from "./workflows";
import { retryWorkflow } from "./workflowRetry";
import {
  formatTaskRetryStatusApproval,
  formatTaskRetryStatusFlag,
  formatTaskRetryStatusNumber,
  formatTaskRetryStatusTaskStatus,
  formatTaskRetryStatusWorkflowState,
  toTaskRetryStatusView,
  type TaskRetryStatusView,
} from "./taskRetryStatus";

export type TaskRetryView = TaskRetryStatusView;

export function toTaskRetryView(task: TaskRecord, workflow: WorkflowRecord | null): TaskRetryView {
  return toTaskRetryStatusView(task, workflow);
}

export function parseTaskRetryView(taskValue: unknown, workflowValue: unknown): TaskRetryView {
  const task = parseTask(taskValue);
  const workflow = workflowValue === null ? null : parseWorkflow(workflowValue);
  return toTaskRetryView(task, workflow);
}

export {
  formatTaskRetryStatusApproval as formatTaskRetryApproval,
  formatTaskRetryStatusFlag as formatTaskRetryFlag,
  formatTaskRetryStatusNumber as formatTaskRetryNumber,
  formatTaskRetryStatusTaskStatus as formatTaskRetryTaskStatus,
  formatTaskRetryStatusWorkflowState as formatTaskRetryWorkflowState,
};

export async function retryTaskWorkflow(workflowId: string): Promise<void> {
  await retryWorkflow(workflowId);
}
