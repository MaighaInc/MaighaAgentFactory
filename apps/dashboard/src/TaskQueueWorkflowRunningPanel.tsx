import { useCallback, useEffect, useState } from "react";
import { fetchProjects, type ProjectRecord } from "./projects";
import { fetchTasks, type TaskRecord } from "./tasks";
import {
  fetchTaskQueueWorkflowRunningView,
  formatTaskQueueWorkflowRunningFlag,
  formatTaskQueueWorkflowRunningLabel,
  formatTaskQueueWorkflowRunningResult,
  formatTaskQueueWorkflowRunningStatus,
  type TaskQueueWorkflowRunningView,
} from "./taskQueueWorkflowRunning";

export function TaskQueueWorkflowRunningPanel() {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [selectedProject, setSelectedProject] = useState<ProjectRecord | null>(null);
  const [tasks, setTasks] = useState<TaskRecord[]>([]);
  const [selectedTask, setSelectedTask] = useState<TaskRecord | null>(null);
  const [status, setStatus] = useState<TaskQueueWorkflowRunningView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setProjects(await fetchProjects());
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Projects could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

  async function handleSelectProject(project: ProjectRecord): Promise<void> {
    setError(null);
    setSelectedProject(project);
    setSelectedTask(null);
    setStatus(null);
    try {
      setTasks(await fetchTasks(project.id));
    } catch (loadError: unknown) {
      setTasks([]);
      setError(loadError instanceof Error ? loadError.message : "Tasks could not be loaded.");
    }
  }

  async function handleSelectTask(task: TaskRecord): Promise<void> {
    if (!selectedProject) {
      return;
    }
    setError(null);
    setSelectedTask(task);
    try {
      setStatus(await fetchTaskQueueWorkflowRunningView(selectedProject.id, task.id));
    } catch (loadError: unknown) {
      setStatus(null);
      setError(loadError instanceof Error ? loadError.message : "Running workflow queue item could not be loaded.");
    }
  }

  async function handleRefresh(): Promise<void> {
    try {
      setError(null);
      setProjects(await fetchProjects());
      if (!selectedProject) {
        return;
      }
      setTasks(await fetchTasks(selectedProject.id));
      if (!selectedTask) {
        return;
      }
      setStatus(await fetchTaskQueueWorkflowRunningView(selectedProject.id, selectedTask.id));
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Running workflow queue item could not be loaded.");
    }
  }

  return (
    <div className="mt-8 grid gap-6">
      <section aria-labelledby="task-queue-workflow-running-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="task-queue-workflow-running-heading" className="text-base font-semibold">
            Running selected workflow queue item
          </h3>
          <button
            type="button"
            onClick={() => void handleRefresh()}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
          >
            Refresh running selected workflow queue item
          </button>
        </div>
        <p className="mt-2 text-sm text-stone-600">
          The running item for a selected workflow is the queue item for that workflow that is currently running.
        </p>
        {loading ? <p className="mt-3 text-sm text-stone-600">Loading running selected workflow queue item…</p> : null}
        {error ? (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}
      </section>

      <section aria-labelledby="task-queue-workflow-running-projects-heading">
        <h3 id="task-queue-workflow-running-projects-heading" className="text-base font-semibold">
          Running selected workflow queue item projects
        </h3>
        <ul className="mt-3 grid gap-2">
          {projects.map((project) => (
            <li key={project.id}>
              <button
                type="button"
                onClick={() => void handleSelectProject(project)}
                className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-left text-sm"
              >
                {project.name}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="task-queue-workflow-running-tasks-heading">
        <h3 id="task-queue-workflow-running-tasks-heading" className="text-base font-semibold">
          Running selected workflow queue item tasks
        </h3>
        <ul className="mt-3 grid gap-2">
          {tasks.map((task) => (
            <li key={task.id}>
              <button
                type="button"
                onClick={() => void handleSelectTask(task)}
                className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-left text-sm"
              >
                {task.title}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="task-queue-workflow-running-detail-heading"
        className="rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <h3 id="task-queue-workflow-running-detail-heading" className="text-base font-semibold">
          Running selected workflow queue item details
        </h3>
        {status ? (
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Has running</dt>
              <dd className="text-sm font-medium">{formatTaskQueueWorkflowRunningFlag(status.hasRunning)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Reason</dt>
              <dd className="text-sm font-medium">{status.reason}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Project</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueWorkflowRunningLabel(status.projectId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Task</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueWorkflowRunningLabel(status.taskId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Workflow</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueWorkflowRunningLabel(status.workflowId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Running count</dt>
              <dd className="text-sm font-medium">{status.runningCount}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Queued count</dt>
              <dd className="text-sm font-medium">{status.queuedCount}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Running status</dt>
              <dd className="text-sm font-medium">{formatTaskQueueWorkflowRunningStatus(status.runningStatus)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Running result</dt>
              <dd className="text-sm font-medium">{formatTaskQueueWorkflowRunningResult(status.runningResult)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Running error</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueWorkflowRunningLabel(status.runningError)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Running queue item</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueWorkflowRunningLabel(status.runningQueueItem)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Running workflow</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueWorkflowRunningLabel(status.runningWorkflow)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Running task</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueWorkflowRunningLabel(status.runningTask)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Running project</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueWorkflowRunningLabel(status.runningProject)}</dd>
            </div>
          </dl>
        ) : null}
      </section>
    </div>
  );
}
