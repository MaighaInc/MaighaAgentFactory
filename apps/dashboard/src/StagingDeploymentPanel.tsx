import { useCallback, useEffect, useState } from "react";
import { fetchProjects, type ProjectRecord } from "./projects";
import {
  deployTaskToStaging,
  fetchTaskStagingDeployment,
  formatStagingRunning,
  type StagingDeploymentRecord,
} from "./stagingDeployment";
import { fetchTasks, type TaskRecord } from "./tasks";

export function StagingDeploymentPanel() {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [selectedProject, setSelectedProject] = useState<ProjectRecord | null>(null);
  const [tasks, setTasks] = useState<TaskRecord[]>([]);
  const [selectedTask, setSelectedTask] = useState<TaskRecord | null>(null);
  const [deployment, setDeployment] = useState<StagingDeploymentRecord | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [deploying, setDeploying] = useState(false);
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
    setDeployment(null);
    setLoaded(false);
    try {
      setTasks(await fetchTasks(project.id));
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Tasks could not be loaded.");
    }
  }

  async function handleSelectTask(task: TaskRecord): Promise<void> {
    if (!selectedProject) {
      return;
    }
    setError(null);
    setSelectedTask(task);
    setLoaded(false);
    try {
      setDeployment(await fetchTaskStagingDeployment(selectedProject.id, task.id));
      setLoaded(true);
    } catch (loadError: unknown) {
      setDeployment(null);
      setLoaded(false);
      setError(loadError instanceof Error ? loadError.message : "Staging deployment could not be loaded.");
    }
  }

  async function handleRefresh(): Promise<void> {
    if (selectedTask) {
      await handleSelectTask(selectedTask);
      return;
    }
    await loadProjects();
  }

  async function handleDeploy(): Promise<void> {
    if (!selectedProject || !selectedTask) {
      return;
    }
    setDeploying(true);
    setError(null);
    try {
      setDeployment(await deployTaskToStaging(selectedProject.id, selectedTask.id));
      setLoaded(true);
    } catch (deployError: unknown) {
      setError(deployError instanceof Error ? deployError.message : "Staging deployment failed.");
      try {
        setDeployment(await fetchTaskStagingDeployment(selectedProject.id, selectedTask.id));
        setLoaded(true);
      } catch {
        setDeployment(null);
        setLoaded(false);
      }
    } finally {
      setDeploying(false);
    }
  }

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <section aria-labelledby="staging-projects-heading">
        <div className="flex items-center justify-between gap-3">
          <h3 id="staging-projects-heading" className="text-base font-semibold">
            Staging projects
          </h3>
          <button
            type="button"
            onClick={() => void handleRefresh()}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
          >
            Refresh staging
          </button>
        </div>
        {loading ? <p className="mt-3 text-sm text-stone-600">Loading projects…</p> : null}
        {error ? (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}
        {!loading && projects.length === 0 ? (
          <p className="mt-3 text-sm text-stone-600">No projects yet. Create a project first.</p>
        ) : null}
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

      <section aria-labelledby="staging-tasks-heading">
        <h3 id="staging-tasks-heading" className="text-base font-semibold">
          Staging tasks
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

      <section
        aria-labelledby="staging-status-heading"
        className="lg:col-span-2 rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="staging-status-heading" className="text-base font-semibold">
            Staging deployment
          </h3>
          <button
            type="button"
            onClick={() => void handleDeploy()}
            disabled={!selectedTask || deploying}
            className="rounded-md bg-stone-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {deploying ? "Deploying to staging…" : "Deploy to staging"}
          </button>
        </div>
        {!selectedTask ? (
          <p className="mt-3 text-sm text-stone-600">Select a task to view staging deployment status.</p>
        ) : null}
        {selectedTask && loaded && !deployment ? (
          <p className="mt-3 text-sm text-stone-600">No staging deployment yet for {selectedTask.title}.</p>
        ) : null}
        {deployment ? (
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Container</dt>
              <dd className="break-all text-sm font-medium">{deployment.containerName}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Container id</dt>
              <dd className="break-all text-sm font-medium">{deployment.containerId}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Image</dt>
              <dd className="break-all text-sm font-medium">{deployment.image}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Host port</dt>
              <dd className="text-sm font-medium">{deployment.hostPort}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Running</dt>
              <dd className="text-sm font-medium">{formatStagingRunning(deployment.running)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Workflow</dt>
              <dd className="break-all text-sm font-medium">{deployment.workflowId}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Created</dt>
              <dd className="text-sm font-medium">{deployment.createdAt}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Updated</dt>
              <dd className="text-sm font-medium">{deployment.updatedAt}</dd>
            </div>
          </dl>
        ) : null}
      </section>
    </div>
  );
}
