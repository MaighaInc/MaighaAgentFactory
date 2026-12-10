import { useCallback, useEffect, useState } from "react";
import { fetchProjects, type ProjectRecord } from "./projects";
import { fetchTasks, type TaskRecord } from "./tasks";
import { fetchTaskWorkflow } from "./workflows";
import {
  fetchWorkflowTimedOutStatus,
  formatWorkflowTimedOutDuration,
  formatWorkflowTimedOutFlag,
  formatWorkflowTimedOutState,
  type WorkflowTimedOutStatus,
} from "./workflowTimedOut";

export function WorkflowTimedOutPanel() {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [selectedProject, setSelectedProject] = useState<ProjectRecord | null>(null);
  const [tasks, setTasks] = useState<TaskRecord[]>([]);
  const [selectedTask, setSelectedTask] = useState<TaskRecord | null>(null);
  const [status, setStatus] = useState<WorkflowTimedOutStatus | null>(null);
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

  async function loadTimedOut(projectId: string, taskId: string): Promise<void> {
    setError(null);
    const workflow = await fetchTaskWorkflow(projectId, taskId);
    if (!workflow) {
      setStatus(null);
      setLoaded(false);
      setError("Create a workflow before viewing whether it has timed out.");
      return;
    }
    setStatus(await fetchWorkflowTimedOutStatus(workflow.id));
    setLoaded(true);
  }

  async function handleSelectTask(task: TaskRecord): Promise<void> {
    if (!selectedProject) {
      return;
    }
    setSelectedTask(task);
    try {
      await loadTimedOut(selectedProject.id, task.id);
    } catch (loadError: unknown) {
      setStatus(null);
      setLoaded(false);
      setError(loadError instanceof Error ? loadError.message : "Workflow timed out status could not be loaded.");
    }
  }

  async function handleRefresh(): Promise<void> {
    if (!selectedProject || !selectedTask) {
      await loadProjects();
      return;
    }
    try {
      await loadTimedOut(selectedProject.id, selectedTask.id);
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Workflow timed out status could not be loaded.");
    }
  }

  return (
    <div className="mt-8 grid gap-6">
      <section aria-labelledby="workflow-timed-out-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="workflow-timed-out-heading" className="text-base font-semibold">
            Workflow timed out
          </h3>
          <button
            type="button"
            onClick={() => void handleRefresh()}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
          >
            Refresh workflow timed out
          </button>
        </div>
        <p className="mt-2 text-sm text-stone-600">
          Timed out shows whether the selected workflow stage has exceeded its timeout.
        </p>
        {loading ? <p className="mt-3 text-sm text-stone-600">Loading projects…</p> : null}
        {error ? (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section aria-labelledby="workflow-timed-out-projects-heading">
          <h3 id="workflow-timed-out-projects-heading" className="text-base font-semibold">
            Timed out projects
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

        <section aria-labelledby="workflow-timed-out-tasks-heading">
          <h3 id="workflow-timed-out-tasks-heading" className="text-base font-semibold">
            Timed out tasks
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
        aria-labelledby="workflow-timed-out-detail-heading"
        className="rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <h3 id="workflow-timed-out-detail-heading" className="text-base font-semibold">
          Timed out details
        </h3>
        {!selectedTask ? (
          <p className="mt-3 text-sm text-stone-600">Select a task to view whether the workflow has timed out.</p>
        ) : null}
        {selectedTask && loaded && !status && !error ? (
          <p className="mt-3 text-sm text-stone-600">No timed out status yet for {selectedTask.title}.</p>
        ) : null}
        {status ? (
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">State</dt>
              <dd className="text-sm font-medium">{status.state}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Timed out</dt>
              <dd className="text-sm font-medium">{formatWorkflowTimedOutState(status.timedOut)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Has timed out</dt>
              <dd className="text-sm font-medium">{formatWorkflowTimedOutFlag(status.timedOut)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Human intervention</dt>
              <dd className="text-sm font-medium">{formatWorkflowTimedOutFlag(status.humanInterventionRequired)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Stage started</dt>
              <dd className="break-all text-sm font-medium">{status.stageStartedAt}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Elapsed</dt>
              <dd className="text-sm font-medium">{formatWorkflowTimedOutDuration(status.elapsedMs)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Timeout</dt>
              <dd className="text-sm font-medium">{formatWorkflowTimedOutDuration(status.timeoutMs)}</dd>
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
