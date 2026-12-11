import { useCallback, useEffect, useState } from "react";
import { fetchProjects, type ProjectRecord } from "./projects";
import { fetchTasks, type TaskRecord } from "./tasks";
import {
  fetchTaskQueueWorkflowCompletedItemsView,
  formatTaskQueueWorkflowCompletedItems,
  formatTaskQueueWorkflowCompletedItemsFlag,
  formatTaskQueueWorkflowCompletedItemsLabel,
  type TaskQueueWorkflowCompletedItemsView,
} from "./taskQueueWorkflowCompletedItems";

export function TaskQueueWorkflowCompletedItemsPanel() {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [selectedProject, setSelectedProject] = useState<ProjectRecord | null>(null);
  const [tasks, setTasks] = useState<TaskRecord[]>([]);
  const [selectedTask, setSelectedTask] = useState<TaskRecord | null>(null);
  const [status, setStatus] = useState<TaskQueueWorkflowCompletedItemsView | null>(null);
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
      setStatus(await fetchTaskQueueWorkflowCompletedItemsView(selectedProject.id, task.id));
    } catch (loadError: unknown) {
      setStatus(null);
      setError(loadError instanceof Error ? loadError.message : "Completed workflow queue items could not be loaded.");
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
      setStatus(await fetchTaskQueueWorkflowCompletedItemsView(selectedProject.id, selectedTask.id));
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Completed workflow queue items could not be loaded.");
    }
  }

  return (
    <div className="mt-8 grid gap-6">
      <section aria-labelledby="task-queue-workflow-completed-items-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="task-queue-workflow-completed-items-heading" className="text-base font-semibold">
            Selected workflow completed items
          </h3>
          <button
            type="button"
            onClick={() => void handleRefresh()}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
          >
            Refresh selected workflow completed items
          </button>
        </div>
        <p className="mt-2 text-sm text-stone-600">
          Completed items for a selected workflow are listed in submission order.
        </p>
        {loading ? <p className="mt-3 text-sm text-stone-600">Loading selected workflow completed items…</p> : null}
        {error ? (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}
      </section>

      <section aria-labelledby="task-queue-workflow-completed-items-projects-heading">
        <h3 id="task-queue-workflow-completed-items-projects-heading" className="text-base font-semibold">
          Selected workflow completed item projects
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

      <section aria-labelledby="task-queue-workflow-completed-items-tasks-heading">
        <h3 id="task-queue-workflow-completed-items-tasks-heading" className="text-base font-semibold">
          Selected workflow completed item tasks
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
        aria-labelledby="task-queue-workflow-completed-items-detail-heading"
        className="rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <h3 id="task-queue-workflow-completed-items-detail-heading" className="text-base font-semibold">
          Selected workflow completed items details
        </h3>
        {status ? (
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Has completed</dt>
              <dd className="text-sm font-medium">{formatTaskQueueWorkflowCompletedItemsFlag(status.hasCompleted)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Reason</dt>
              <dd className="text-sm font-medium">{status.reason}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Project</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueWorkflowCompletedItemsLabel(status.projectId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Task</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueWorkflowCompletedItemsLabel(status.taskId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Workflow</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueWorkflowCompletedItemsLabel(status.workflowId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Item count</dt>
              <dd className="text-sm font-medium">{status.itemCount}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Completed count</dt>
              <dd className="text-sm font-medium">{status.completedCount}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">First completed item</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueWorkflowCompletedItemsLabel(status.firstQueueItem)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Last completed item</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueWorkflowCompletedItemsLabel(status.lastQueueItem)}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs uppercase tracking-wide text-stone-500">Completed items</dt>
              <dd className="whitespace-pre-wrap break-all text-sm font-medium">{formatTaskQueueWorkflowCompletedItems(status.items)}</dd>
            </div>
          </dl>
        ) : null}
      </section>
    </div>
  );
}
