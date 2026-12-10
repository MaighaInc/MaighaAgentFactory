import { useCallback, useEffect, useState } from "react";
import {
  fetchTaskContainerHealth,
  formatHealthState,
  latestContainerHealth,
  type ContainerHealthRecord,
} from "./containerHealth";
import { fetchProjects, type ProjectRecord } from "./projects";
import { fetchTasks, type TaskRecord } from "./tasks";

function displayFlag(value: boolean | null): string {
  if (value === null) {
    return "Not recorded";
  }
  return value ? "Yes" : "No";
}

export function ContainerHealthPanel() {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [selectedProject, setSelectedProject] = useState<ProjectRecord | null>(null);
  const [tasks, setTasks] = useState<TaskRecord[]>([]);
  const [selectedTask, setSelectedTask] = useState<TaskRecord | null>(null);
  const [records, setRecords] = useState<ContainerHealthRecord[]>([]);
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
      setRecords(await fetchTaskContainerHealth(selectedProject.id, task.id));
    } catch (loadError: unknown) {
      setRecords([]);
      setError(loadError instanceof Error ? loadError.message : "Container health could not be loaded.");
    }
  }

  async function handleRefresh(): Promise<void> {
    if (selectedTask) {
      await handleSelectTask(selectedTask);
      return;
    }
    await loadProjects();
  }

  const latest = latestContainerHealth(records);

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <section aria-labelledby="health-projects-heading">
        <div className="flex items-center justify-between gap-3">
          <h3 id="health-projects-heading" className="text-base font-semibold">
            Health projects
          </h3>
          <button
            type="button"
            onClick={() => void handleRefresh()}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
          >
            Refresh health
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

      <section aria-labelledby="health-tasks-heading">
        <h3 id="health-tasks-heading" className="text-base font-semibold">
          Health tasks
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
        aria-labelledby="container-health-heading"
        className="lg:col-span-2 rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <h3 id="container-health-heading" className="text-base font-semibold">
          Container health
        </h3>
        {!selectedTask ? (
          <p className="mt-3 text-sm text-stone-600">Select a task to view container health.</p>
        ) : null}
        {selectedTask && records.length === 0 && !error ? (
          <p className="mt-3 text-sm text-stone-600">No container health yet for {selectedTask.title}.</p>
        ) : null}
        {latest ? (
          <div className="mt-3 grid gap-4">
            <dl className="grid gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-xs uppercase tracking-wide text-stone-500">Latest status</dt>
                <dd className="text-sm font-medium">{latest.status}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-stone-500">Health</dt>
                <dd className="text-sm font-medium">{formatHealthState(latest.healthy)}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-stone-500">Recorded</dt>
                <dd className="text-sm font-medium">{latest.createdAt}</dd>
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
                <dd className="text-sm font-medium">{displayFlag(latest.running)}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-stone-500">HTTP status</dt>
                <dd className="text-sm font-medium">{latest.statusCode ?? "Not recorded"}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-stone-500">Greeting found</dt>
                <dd className="text-sm font-medium">{displayFlag(latest.greetingFound)}</dd>
              </div>
            </dl>
            {latest.errors.length > 0 ? (
              <p className="text-sm text-red-700">{latest.errors.join(" ")}</p>
            ) : null}
            {latest.body !== "" ? (
              <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-md border border-stone-300 bg-white p-3 text-xs">
                {latest.body}
              </pre>
            ) : null}
            {records.length > 1 ? (
              <div>
                <p className="text-sm font-medium">Earlier checks</p>
                <ul className="mt-2 grid gap-2">
                  {records.slice(1).map((record) => (
                    <li key={record.id} className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm">
                      {record.createdAt} · {record.status} · {formatHealthState(record.healthy)}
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
