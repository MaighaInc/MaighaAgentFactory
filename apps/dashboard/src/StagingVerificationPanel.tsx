import { useCallback, useEffect, useState } from "react";
import { fetchProjects, type ProjectRecord } from "./projects";
import {
  fetchTaskStagingVerification,
  formatVerificationFlag,
  formatVerificationHealth,
  verifyTaskStagingDeployment,
  type StagingVerificationRecord,
} from "./stagingVerification";
import { fetchTasks, type TaskRecord } from "./tasks";

export function StagingVerificationPanel() {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [selectedProject, setSelectedProject] = useState<ProjectRecord | null>(null);
  const [tasks, setTasks] = useState<TaskRecord[]>([]);
  const [selectedTask, setSelectedTask] = useState<TaskRecord | null>(null);
  const [verification, setVerification] = useState<StagingVerificationRecord | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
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
    setVerification(null);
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
      setVerification(await fetchTaskStagingVerification(selectedProject.id, task.id));
      setLoaded(true);
    } catch (loadError: unknown) {
      setVerification(null);
      setLoaded(false);
      setError(loadError instanceof Error ? loadError.message : "Staging verification could not be loaded.");
    }
  }

  async function handleRefresh(): Promise<void> {
    if (selectedTask) {
      await handleSelectTask(selectedTask);
      return;
    }
    await loadProjects();
  }

  async function handleVerify(): Promise<void> {
    if (!selectedProject || !selectedTask) {
      return;
    }
    setVerifying(true);
    setError(null);
    try {
      const result = await verifyTaskStagingDeployment(selectedProject.id, selectedTask.id);
      setVerification(result);
      setLoaded(true);
      if (!result.healthy) {
        setError("Staging deployment is not healthy.");
      }
    } catch (verifyError: unknown) {
      setError(verifyError instanceof Error ? verifyError.message : "Staging verification failed.");
      try {
        setVerification(await fetchTaskStagingVerification(selectedProject.id, selectedTask.id));
        setLoaded(true);
      } catch {
        setVerification(null);
        setLoaded(false);
      }
    } finally {
      setVerifying(false);
    }
  }

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <section aria-labelledby="verification-projects-heading">
        <div className="flex items-center justify-between gap-3">
          <h3 id="verification-projects-heading" className="text-base font-semibold">
            Verification projects
          </h3>
          <button
            type="button"
            onClick={() => void handleRefresh()}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
          >
            Refresh verification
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

      <section aria-labelledby="verification-tasks-heading">
        <h3 id="verification-tasks-heading" className="text-base font-semibold">
          Verification tasks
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
        aria-labelledby="verification-status-heading"
        className="lg:col-span-2 rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="verification-status-heading" className="text-base font-semibold">
            Staging verification
          </h3>
          <button
            type="button"
            onClick={() => void handleVerify()}
            disabled={!selectedTask || verifying}
            className="rounded-md bg-stone-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {verifying ? "Verifying staging deployment…" : "Verify staging deployment"}
          </button>
        </div>
        {!selectedTask ? (
          <p className="mt-3 text-sm text-stone-600">Select a task to view staging verification results.</p>
        ) : null}
        {selectedTask && loaded && !verification ? (
          <p className="mt-3 text-sm text-stone-600">No staging verification yet for {selectedTask.title}.</p>
        ) : null}
        {verification ? (
          <div className="mt-3 grid gap-4">
            <dl className="grid gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-xs uppercase tracking-wide text-stone-500">Health</dt>
                <dd className="text-sm font-medium">{formatVerificationHealth(verification.healthy)}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-stone-500">Container</dt>
                <dd className="break-all text-sm font-medium">{verification.containerName}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-stone-500">Host port</dt>
                <dd className="text-sm font-medium">{verification.hostPort}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-stone-500">Running</dt>
                <dd className="text-sm font-medium">{formatVerificationFlag(verification.running)}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-stone-500">HTTP status</dt>
                <dd className="text-sm font-medium">{verification.statusCode}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-stone-500">Greeting found</dt>
                <dd className="text-sm font-medium">{formatVerificationFlag(verification.greetingFound)}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-stone-500">Created</dt>
                <dd className="text-sm font-medium">{verification.createdAt}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-stone-500">Updated</dt>
                <dd className="text-sm font-medium">{verification.updatedAt}</dd>
              </div>
            </dl>
            {verification.body !== "" ? (
              <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-md border border-stone-300 bg-white p-3 text-xs">
                {verification.body}
              </pre>
            ) : null}
          </div>
        ) : null}
      </section>
    </div>
  );
}
