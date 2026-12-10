import { useCallback, useEffect, useState } from "react";
import { fetchProjects, type ProjectRecord } from "./projects";
import { fetchTasks, type TaskRecord } from "./tasks";
import { fetchTaskWorkflow } from "./workflows";
import {
  fetchWorkflowTimeout,
  formatWorkflowTimeoutFlag,
  formatWorkflowTimeoutState,
  remainingWorkflowTimeoutMs,
  type WorkflowTimeoutStatus,
} from "./workflowTimeout";

export function WorkflowTimeoutPanel() {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [selectedProject, setSelectedProject] = useState<ProjectRecord | null>(null);
  const [tasks, setTasks] = useState<TaskRecord[]>([]);
  const [selectedTask, setSelectedTask] = useState<TaskRecord | null>(null);
  const [status, setStatus] = useState<WorkflowTimeoutStatus | null>(null);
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

  const loadTimeout = useCallback(async (projectId: string, taskId: string): Promise<void> => {
    const workflow = await fetchTaskWorkflow(projectId, taskId);
    if (!workflow) {
      setStatus(null);
      setLoaded(false);
      setError("Create a workflow before viewing timeout status.");
      return;
    }
    const next = await fetchWorkflowTimeout(workflow.id);
    setError(null);
    setStatus(next);
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!selectedProject || !selectedTask || !loaded) {
      return;
    }
    const timer = window.setInterval(() => {
      void loadTimeout(selectedProject.id, selectedTask.id).catch((loadError: unknown) => {
        setError(loadError instanceof Error ? loadError.message : "Workflow timeout status could not be loaded.");
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [loaded, loadTimeout, selectedProject, selectedTask]);

  async function handleSelectTask(task: TaskRecord): Promise<void> {
    if (!selectedProject) {
      return;
    }
    setSelectedTask(task);
    setError(null);
    try {
      await loadTimeout(selectedProject.id, task.id);
    } catch (loadError: unknown) {
      setStatus(null);
      setLoaded(false);
      setError(loadError instanceof Error ? loadError.message : "Workflow timeout status could not be loaded.");
    }
  }

  async function handleRefresh(): Promise<void> {
    if (!selectedProject || !selectedTask) {
      await loadProjects();
      return;
    }
    try {
      await loadTimeout(selectedProject.id, selectedTask.id);
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Workflow timeout status could not be loaded.");
    }
  }

  return (
    <div className="mt-8 grid gap-6">
      <section aria-labelledby="workflow-timeout-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="workflow-timeout-heading" className="text-base font-semibold">
            Workflow timeout status
          </h3>
          <button
            type="button"
            onClick={() => void handleRefresh()}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
          >
            Refresh workflow timeout
          </button>
        </div>
        <p className="mt-2 text-sm text-stone-600">
          Timeout status shows whether the current workflow stage is still within the timeout, how long it has been running, and whether human intervention is required.
        </p>
        {loading ? <p className="mt-3 text-sm text-stone-600">Loading projects…</p> : null}
        {error ? (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section aria-labelledby="workflow-timeout-projects-heading">
          <h3 id="workflow-timeout-projects-heading" className="text-base font-semibold">
            Timeout projects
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

        <section aria-labelledby="workflow-timeout-tasks-heading">
          <h3 id="workflow-timeout-tasks-heading" className="text-base font-semibold">
            Timeout tasks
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
        aria-labelledby="workflow-timeout-detail-heading"
        className="rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <h3 id="workflow-timeout-detail-heading" className="text-base font-semibold">
          Timeout details
        </h3>
        {!selectedTask ? (
          <p className="mt-3 text-sm text-stone-600">Select a task to view workflow timeout status.</p>
        ) : null}
        {selectedTask && loaded && !status && !error ? (
          <p className="mt-3 text-sm text-stone-600">No workflow timeout status yet for {selectedTask.title}.</p>
        ) : null}
        {status ? (
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Status</dt>
              <dd className="text-sm font-medium">{formatWorkflowTimeoutState(status.timedOut)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">State</dt>
              <dd className="text-sm font-medium">{status.state}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Timed out</dt>
              <dd className="text-sm font-medium">{formatWorkflowTimeoutFlag(status.timedOut)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Human intervention</dt>
              <dd className="text-sm font-medium">{formatWorkflowTimeoutFlag(status.humanInterventionRequired)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Elapsed</dt>
              <dd className="text-sm font-medium">{status.elapsedMs} ms</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Timeout</dt>
              <dd className="text-sm font-medium">{status.timeoutMs} ms</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Remaining</dt>
              <dd className="text-sm font-medium">{remainingWorkflowTimeoutMs(status)} ms</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Stage started</dt>
              <dd className="break-all text-sm font-medium">{status.stageStartedAt}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs uppercase tracking-wide text-stone-500">Workflow</dt>
              <dd className="break-all text-sm font-medium">{status.workflowId}</dd>
            </div>
          </dl>
        ) : null}
      </section>
    </div>
  );
}
