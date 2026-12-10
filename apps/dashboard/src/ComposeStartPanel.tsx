import { useCallback, useEffect, useState } from "react";
import {
  fetchTaskComposeStarts,
  formatComposeFlag,
  latestComposeStart,
  startTaskCompose,
  type ComposeStartRecord,
} from "./composeStart";
import { fetchProjects, type ProjectRecord } from "./projects";
import { fetchTasks, type TaskRecord } from "./tasks";

export function ComposeStartPanel() {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [selectedProject, setSelectedProject] = useState<ProjectRecord | null>(null);
  const [tasks, setTasks] = useState<TaskRecord[]>([]);
  const [selectedTask, setSelectedTask] = useState<TaskRecord | null>(null);
  const [records, setRecords] = useState<ComposeStartRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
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
    setRecords([]);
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
    try {
      setRecords(await fetchTaskComposeStarts(selectedProject.id, task.id));
    } catch (loadError: unknown) {
      setRecords([]);
      setError(loadError instanceof Error ? loadError.message : "Docker Compose start results could not be loaded.");
    }
  }

  async function handleRefresh(): Promise<void> {
    if (selectedTask) {
      await handleSelectTask(selectedTask);
      return;
    }
    await loadProjects();
  }

  async function handleStart(): Promise<void> {
    if (!selectedProject || !selectedTask) {
      return;
    }
    setStarting(true);
    setError(null);
    try {
      await startTaskCompose(selectedProject.id, selectedTask.id);
      setRecords(await fetchTaskComposeStarts(selectedProject.id, selectedTask.id));
    } catch (startError: unknown) {
      setError(startError instanceof Error ? startError.message : "Docker Compose start failed.");
      try {
        setRecords(await fetchTaskComposeStarts(selectedProject.id, selectedTask.id));
      } catch {
        setRecords([]);
      }
    } finally {
      setStarting(false);
    }
  }

  const latest = latestComposeStart(records);

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <section aria-labelledby="compose-projects-heading">
        <div className="flex items-center justify-between gap-3">
          <h3 id="compose-projects-heading" className="text-base font-semibold">
            Compose projects
          </h3>
          <button
            type="button"
            onClick={() => void handleRefresh()}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
          >
            Refresh Compose starts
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

      <section aria-labelledby="compose-tasks-heading">
        <h3 id="compose-tasks-heading" className="text-base font-semibold">
          Compose tasks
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
        aria-labelledby="compose-start-heading"
        className="lg:col-span-2 rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="compose-start-heading" className="text-base font-semibold">
            Docker Compose start
          </h3>
          <button
            type="button"
            onClick={() => void handleStart()}
            disabled={!selectedTask || starting}
            className="rounded-md bg-stone-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {starting ? "Starting with Docker Compose…" : "Start with Docker Compose"}
          </button>
        </div>
        {!selectedTask ? (
          <p className="mt-3 text-sm text-stone-600">Select a task to view Docker Compose start results.</p>
        ) : null}
        {selectedTask && records.length === 0 && !error ? (
          <p className="mt-3 text-sm text-stone-600">No Docker Compose start yet for {selectedTask.title}.</p>
        ) : null}
        {latest ? (
          <div className="mt-3 grid gap-4">
            <dl className="grid gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-xs uppercase tracking-wide text-stone-500">Latest status</dt>
                <dd className="text-sm font-medium">{latest.status}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-stone-500">Recorded</dt>
                <dd className="text-sm font-medium">{latest.createdAt}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-stone-500">Project</dt>
                <dd className="break-all text-sm font-medium">{latest.projectName ?? "Not recorded"}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-stone-500">Container</dt>
                <dd className="break-all text-sm font-medium">{latest.containerName ?? "Not recorded"}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-stone-500">Host port</dt>
                <dd className="text-sm font-medium">{latest.hostPort ?? "Not recorded"}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-stone-500">Running</dt>
                <dd className="text-sm font-medium">{formatComposeFlag(latest.running)}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-stone-500">HTTP status</dt>
                <dd className="text-sm font-medium">{latest.statusCode ?? "Not recorded"}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-stone-500">Greeting found</dt>
                <dd className="text-sm font-medium">{formatComposeFlag(latest.greetingFound)}</dd>
              </div>
            </dl>
            {latest.errors.length > 0 ? <p className="text-sm text-red-700">{latest.errors.join(" ")}</p> : null}
            {latest.body !== "" ? (
              <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-md border border-stone-300 bg-white p-3 text-xs">
                {latest.body}
              </pre>
            ) : null}
            {records.length > 1 ? (
              <div>
                <p className="text-sm font-medium">Earlier starts</p>
                <ul className="mt-2 grid gap-2">
                  {records.slice(1).map((record) => (
                    <li key={record.id} className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm">
                      {record.createdAt} · {record.status} · {record.containerName ?? "Not recorded"}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        ) : null}
      </section>
    </div>
  );
}
