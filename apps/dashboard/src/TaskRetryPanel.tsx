import { useCallback, useEffect, useState } from "react";
import { fetchProjects, type ProjectRecord } from "./projects";
import { fetchTasks, type TaskRecord } from "./tasks";
import { fetchTaskWorkflow } from "./workflows";
import {
  formatTaskRetryApproval,
  formatTaskRetryFlag,
  formatTaskRetryNumber,
  formatTaskRetryTaskStatus,
  formatTaskRetryWorkflowState,
  retryTaskWorkflow,
  toTaskRetryView,
  type TaskRetryView,
} from "./taskRetry";

export function TaskRetryPanel() {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [selectedProject, setSelectedProject] = useState<ProjectRecord | null>(null);
  const [tasks, setTasks] = useState<TaskRecord[]>([]);
  const [selectedTask, setSelectedTask] = useState<TaskRecord | null>(null);
  const [status, setStatus] = useState<TaskRetryView | null>(null);
  const [loaded, setLoaded] = useState(false);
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
    setLoaded(false);
    try {
      setTasks(await fetchTasks(project.id));
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Tasks could not be loaded.");
    }
  }

  async function loadRetry(projectId: string, task: TaskRecord): Promise<void> {
    const latestTasks = await fetchTasks(projectId);
    setTasks(latestTasks);
    const current = latestTasks.find((item) => item.id === task.id) ?? task;
    setSelectedTask(current);
    const workflow = await fetchTaskWorkflow(projectId, current.id);
    setStatus(toTaskRetryView(current, workflow));
    setLoaded(true);
  }

  async function handleSelectTask(task: TaskRecord): Promise<void> {
    if (!selectedProject) {
      return;
    }
    setSelectedTask(task);
    setError(null);
    try {
      await loadRetry(selectedProject.id, task);
    } catch (loadError: unknown) {
      setStatus(null);
      setLoaded(false);
      setError(loadError instanceof Error ? loadError.message : "Task workflow retry could not be loaded.");
    }
  }

  async function handleRefresh(): Promise<void> {
    if (!selectedProject || !selectedTask) {
      await loadProjects();
      return;
    }
    try {
      setError(null);
      await loadRetry(selectedProject.id, selectedTask);
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Task workflow retry could not be loaded.");
    }
  }

  async function handleRetry(): Promise<void> {
    if (!selectedProject || !selectedTask || !status?.workflowId) {
      return;
    }
    try {
      setError(null);
      await retryTaskWorkflow(status.workflowId);
      await loadRetry(selectedProject.id, selectedTask);
    } catch (retryError: unknown) {
      const message = retryError instanceof Error ? retryError.message : "The task workflow could not be retried.";
      try {
        await loadRetry(selectedProject.id, selectedTask);
      } catch {
        setStatus(null);
        setLoaded(false);
      }
      setError(message);
    }
  }

  return (
    <div className="mt-8 grid gap-6">
      <section aria-labelledby="task-retry-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="task-retry-heading" className="text-base font-semibold">
            Task workflow retry
          </h3>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void handleRefresh()}
              className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
            >
              Refresh task workflow retry
            </button>
            <button
              type="button"
              onClick={() => void handleRetry()}
              disabled={!status?.workflowId || status.retryAllowed !== true}
              className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium disabled:opacity-50"
            >
              Retry selected task workflow
            </button>
          </div>
        </div>
        <p className="mt-2 text-sm text-stone-600">
          Retry records another attempt for the selected task workflow when another retry is allowed.
        </p>
        {loading ? <p className="mt-3 text-sm text-stone-600">Loading projects…</p> : null}
        {error ? (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section aria-labelledby="task-retry-projects-heading">
          <h3 id="task-retry-projects-heading" className="text-base font-semibold">
            Task workflow retry projects
          </h3>
          <ul className="mt-3 grid gap-2">
            {projects.map((project) => (
              <li key={project.id}>
                <button
                  type="button"
                  onClick={() => void handleSelectProject(project)}
                  className="w-full rounded-md border border-stone-300 bg-stone-50 px-3 py-2 text-left"
                >
                  <span className="block text-sm font-medium">{project.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="task-retry-tasks-heading">
          <h3 id="task-retry-tasks-heading" className="text-base font-semibold">
            Task workflow retry tasks
          </h3>
          {selectedProject ? (
            tasks.length === 0 ? (
              <p className="mt-3 text-sm text-stone-600">No tasks yet for this project.</p>
            ) : (
              <ul className="mt-3 grid gap-2">
                {tasks.map((task) => (
                  <li key={task.id}>
                    <button
                      type="button"
                      onClick={() => void handleSelectTask(task)}
                      className="w-full rounded-md border border-stone-300 bg-stone-50 px-3 py-2 text-left"
                    >
                      <span className="block text-sm font-medium">{task.title}</span>
                      <span className="block text-xs text-stone-500">{task.status}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )
          ) : (
            <p className="mt-3 text-sm text-stone-600">Select a project to view its tasks.</p>
          )}
        </section>
      </div>

      <section
        aria-labelledby="task-retry-detail-heading"
        className="rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <h3 id="task-retry-detail-heading" className="text-base font-semibold">
          Task workflow retry details
        </h3>
        {!selectedTask ? (
          <p className="mt-3 text-sm text-stone-600">Select a task to retry its workflow.</p>
        ) : null}
        {selectedTask && loaded && !status && !error ? (
          <p className="mt-3 text-sm text-stone-600">No workflow retry status yet for {selectedTask.title}.</p>
        ) : null}
        {status ? (
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Retry count</dt>
              <dd className="text-sm font-medium">{formatTaskRetryNumber(status.retryCount)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Retry limit</dt>
              <dd className="text-sm font-medium">{formatTaskRetryNumber(status.retryLimit)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Remaining retries</dt>
              <dd className="text-sm font-medium">{formatTaskRetryNumber(status.remainingRetries)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Retry allowed</dt>
              <dd className="text-sm font-medium">{formatTaskRetryFlag(status.retryAllowed)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Human intervention</dt>
              <dd className="text-sm font-medium">{formatTaskRetryFlag(status.humanInterventionRequired)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Timed out</dt>
              <dd className="text-sm font-medium">{formatTaskRetryFlag(status.timedOut)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Approval</dt>
              <dd className="text-sm font-medium">{formatTaskRetryApproval(status.approvalStatus)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Status</dt>
              <dd className="text-sm font-medium">{formatTaskRetryTaskStatus(status.status)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">State</dt>
              <dd className="text-sm font-medium">{formatTaskRetryWorkflowState(status.state)}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs uppercase tracking-wide text-stone-500">Title</dt>
              <dd className="break-all text-sm font-medium">{status.title}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Project</dt>
              <dd className="break-all text-sm font-medium">{status.projectId}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Task</dt>
              <dd className="break-all text-sm font-medium">{status.taskId}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Workflow</dt>
              <dd className="break-all text-sm font-medium">{status.workflowId ?? "None"}</dd>
            </div>
          </dl>
        ) : null}
      </section>
    </div>
  );
}
