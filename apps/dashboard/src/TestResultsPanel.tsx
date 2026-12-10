import { useCallback, useEffect, useState } from "react";
import { fetchProjects, type ProjectRecord } from "./projects";
import { fetchTasks, type TaskRecord } from "./tasks";
import { fetchTaskTestResults, latestTestResult, type TestResultRecord } from "./testResults";

export function TestResultsPanel() {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [selectedProject, setSelectedProject] = useState<ProjectRecord | null>(null);
  const [tasks, setTasks] = useState<TaskRecord[]>([]);
  const [selectedTask, setSelectedTask] = useState<TaskRecord | null>(null);
  const [results, setResults] = useState<TestResultRecord[]>([]);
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
    setResults([]);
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
      setResults(await fetchTaskTestResults(selectedProject.id, task.id));
    } catch (loadError: unknown) {
      setResults([]);
      setError(loadError instanceof Error ? loadError.message : "Test results could not be loaded.");
    }
  }

  async function handleRefresh(): Promise<void> {
    if (selectedTask) {
      await handleSelectTask(selectedTask);
      return;
    }
    await loadProjects();
  }

  const latest = latestTestResult(results);

  return (
    <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <section aria-labelledby="test-projects-heading">
        <div className="flex items-center justify-between gap-3">
          <h3 id="test-projects-heading" className="text-base font-semibold">
            Projects
          </h3>
          <button
            type="button"
            onClick={() => void handleRefresh()}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
          >
            Refresh results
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

      <section aria-labelledby="test-tasks-heading">
        <h3 id="test-tasks-heading" className="text-base font-semibold">
          Development tasks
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
        aria-labelledby="test-results-heading"
        className="lg:col-span-2 rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <h3 id="test-results-heading" className="text-base font-semibold">
          Test results
        </h3>
        {!selectedTask ? (
          <p className="mt-3 text-sm text-stone-600">Select a task to view test results.</p>
        ) : null}
        {selectedTask && results.length === 0 && !error ? (
          <p className="mt-3 text-sm text-stone-600">No test results yet for {selectedTask.title}.</p>
        ) : null}
        {latest ? (
          <div className="mt-3 grid gap-4">
            <dl className="grid gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-xs uppercase tracking-wide text-stone-500">Latest result</dt>
                <dd className="text-sm font-medium">{latest.passed ? "passed" : "failed"}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-stone-500">Recorded</dt>
                <dd className="text-sm font-medium">{latest.createdAt}</dd>
              </div>
            </dl>
            <ul className="grid gap-2">
              {latest.cases.map((item) => (
                <li key={item.id} className="rounded-md border border-stone-300 bg-white px-3 py-2">
                  <p className="text-sm font-medium">{item.name}</p>
                  <p className="mt-1 text-xs font-medium uppercase tracking-wide text-stone-600">
                    Result: {item.passed ? "passed" : "failed"}
                  </p>
                  <p className="text-xs text-stone-500">Actual: {item.actual}</p>
                </li>
              ))}
            </ul>
            {results.length > 1 ? (
              <div>
                <p className="text-sm font-medium">Earlier executions</p>
                <ul className="mt-2 grid gap-2">
                  {results.slice(1).map((result) => (
                    <li key={result.id} className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm">
                      {result.createdAt} · {result.passed ? "passed" : "failed"}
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
