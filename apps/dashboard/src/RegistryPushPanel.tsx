import { useCallback, useEffect, useState } from "react";
import { fetchProjects, type ProjectRecord } from "./projects";
import { fetchTaskRegistryPush, pushTaskImage, type RegistryPushRecord } from "./registryPush";
import { fetchTasks, type TaskRecord } from "./tasks";

export function RegistryPushPanel() {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [selectedProject, setSelectedProject] = useState<ProjectRecord | null>(null);
  const [tasks, setTasks] = useState<TaskRecord[]>([]);
  const [selectedTask, setSelectedTask] = useState<TaskRecord | null>(null);
  const [push, setPush] = useState<RegistryPushRecord | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [pushing, setPushing] = useState(false);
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
    setPush(null);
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
      setPush(await fetchTaskRegistryPush(selectedProject.id, task.id));
      setLoaded(true);
    } catch (loadError: unknown) {
      setPush(null);
      setLoaded(false);
      setError(loadError instanceof Error ? loadError.message : "Registry push status could not be loaded.");
    }
  }

  async function handleRefresh(): Promise<void> {
    if (selectedTask) {
      await handleSelectTask(selectedTask);
      return;
    }
    await loadProjects();
  }

  async function handlePush(): Promise<void> {
    if (!selectedProject || !selectedTask) {
      return;
    }
    setPushing(true);
    setError(null);
    try {
      setPush(await pushTaskImage(selectedProject.id, selectedTask.id));
      setLoaded(true);
    } catch (pushError: unknown) {
      setError(pushError instanceof Error ? pushError.message : "Registry push failed.");
      try {
        setPush(await fetchTaskRegistryPush(selectedProject.id, selectedTask.id));
        setLoaded(true);
      } catch {
        setPush(null);
        setLoaded(false);
      }
    } finally {
      setPushing(false);
    }
  }

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <section aria-labelledby="registry-projects-heading">
        <div className="flex items-center justify-between gap-3">
          <h3 id="registry-projects-heading" className="text-base font-semibold">
            Registry projects
          </h3>
          <button
            type="button"
            onClick={() => void handleRefresh()}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
          >
            Refresh registry push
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

      <section aria-labelledby="registry-tasks-heading">
        <h3 id="registry-tasks-heading" className="text-base font-semibold">
          Registry tasks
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
        aria-labelledby="registry-status-heading"
        className="lg:col-span-2 rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="registry-status-heading" className="text-base font-semibold">
            Registry push
          </h3>
          <button
            type="button"
            onClick={() => void handlePush()}
            disabled={!selectedTask || pushing}
            className="rounded-md bg-stone-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {pushing ? "Pushing image…" : "Push image"}
          </button>
        </div>
        {!selectedTask ? (
          <p className="mt-3 text-sm text-stone-600">Select a task to view registry push status.</p>
        ) : null}
        {selectedTask && loaded && !push ? (
          <p className="mt-3 text-sm text-stone-600">No registry push yet for {selectedTask.title}.</p>
        ) : null}
        {push ? (
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Registry</dt>
              <dd className="break-all text-sm font-medium">{push.registry}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Source image</dt>
              <dd className="break-all text-sm font-medium">{push.sourceImage}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Registry image</dt>
              <dd className="break-all text-sm font-medium">{push.registryImage}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Image id</dt>
              <dd className="break-all text-sm font-medium">{push.imageId}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs uppercase tracking-wide text-stone-500">Digest</dt>
              <dd className="break-all text-sm font-medium">{push.digest === "" ? "Not recorded" : push.digest}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Created</dt>
              <dd className="text-sm font-medium">{push.createdAt}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Updated</dt>
              <dd className="text-sm font-medium">{push.updatedAt}</dd>
            </div>
          </dl>
        ) : null}
      </section>
    </div>
  );
}
