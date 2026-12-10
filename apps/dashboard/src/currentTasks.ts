import type { TaskRecord, TaskStatus } from "./tasks";

export interface CurrentTaskSource {
  projectId: string;
  projectName: string;
  task: TaskRecord;
  workflowState: string | null;
}

export interface CurrentTaskView {
  id: string;
  projectId: string;
  projectName: string;
  title: string;
  status: TaskStatus;
  workflowState: string;
  updatedAt: string;
}

export function isCurrentTask(status: string): boolean {
  return status !== "done";
}

export function collectCurrentTasks(sources: CurrentTaskSource[]): CurrentTaskView[] {
  return sources
    .filter((source) => isCurrentTask(source.task.status))
    .map((source) => ({
      id: source.task.id,
      projectId: source.projectId,
      projectName: source.projectName,
      title: source.task.title,
      status: source.task.status,
      workflowState: source.workflowState ?? "No workflow",
      updatedAt: source.task.updatedAt,
    }))
    .sort((left, right) => {
      const byTime = right.updatedAt.localeCompare(left.updatedAt);
      return byTime !== 0 ? byTime : left.title.localeCompare(right.title);
    });
}
