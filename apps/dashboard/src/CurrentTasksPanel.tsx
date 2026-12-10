import { useCallback, useEffect, useState } from "react";
import { collectCurrentTasks, isCurrentTask, type CurrentTaskView } from "./currentTasks";
import { fetchProjects } from "./projects";
import { fetchTasks } from "./tasks";
import { fetchTaskWorkflow } from "./workflows";

export function CurrentTasksPanel() {
  const [tasks, setTasks] = useState<CurrentTaskView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCurrentTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const projects = await fetchProjects();
      const sources = [];
      for (const project of projects) {
        const projectTasks = await fetchTasks(project.id);
        for (const task of projectTasks) {
          if (!isCurrentTask(task.status)) {
            continue;
          }
          const workflow = await fetchTaskWorkflow(project.id, task.id);
          sources.push({
            projectId: project.id,
            projectName: project.name,
            task,
            workflowState: workflow?.state ?? null,
          });
        }
      }
      setTasks(collectCurrentTasks(sources));
    } catch (loadError: unknown) {
      setTasks([]);
      setError(loadError instanceof Error ? loadError.message : "Current tasks could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCurrentTasks();
  }, [loadCurrentTasks]);

  return (
    <section aria-labelledby="current-tasks-heading" className="mt-6 rounded-lg border border-stone-200 bg-stone-50 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h3 id="current-tasks-heading" className="text-base font-semibold">
          Current tasks
        </h3>
        <button
          type="button"
          onClick={() => void loadCurrentTasks()}
          className="w-fit rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium text-stone-800"
        >
          Refresh tasks
        </button>
      </div>
      <p className="mt-2 text-sm text-stone-600">Unfinished development tasks across projects.</p>
      {loading ? <p className="mt-3 text-sm text-stone-600">Loading current tasks…</p> : null}
      {error ? (
        <p role="alert" className="mt-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}
      {!loading && !error && tasks.length === 0 ? (
        <p className="mt-3 text-sm text-stone-600">No current tasks.</p>
      ) : null}
      {tasks.length > 0 ? (
        <ul className="mt-3 grid gap-2">
          {tasks.map((task) => (
            <li key={task.id} className="rounded-md border border-stone-300 bg-white px-3 py-2">
              <p className="text-sm font-medium">{task.title}</p>
              <p className="text-xs text-stone-500">{task.projectName}</p>
              <p className="mt-1 text-xs font-medium uppercase tracking-wide text-stone-600">
                Status: {task.status}
              </p>
              <p className="text-xs text-stone-500">Workflow: {task.workflowState}</p>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
