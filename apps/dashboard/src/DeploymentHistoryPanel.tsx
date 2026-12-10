import { useCallback, useEffect, useState } from "react";
import {
  fetchProjectDeploymentHistory,
  fetchTaskDeploymentHistory,
  formatDeploymentEvent,
  type DeploymentHistoryEvent,
} from "./deploymentHistory";
import { fetchProjects, type ProjectRecord } from "./projects";
import { fetchTasks, type TaskRecord } from "./tasks";

export function DeploymentHistoryPanel() {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [selectedProject, setSelectedProject] = useState<ProjectRecord | null>(null);
  const [tasks, setTasks] = useState<TaskRecord[]>([]);
  const [selectedTask, setSelectedTask] = useState<TaskRecord | null>(null);
  const [taskEvents, setTaskEvents] = useState<DeploymentHistoryEvent[]>([]);
  const [projectEvents, setProjectEvents] = useState<DeploymentHistoryEvent[]>([]);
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
    setTaskEvents([]);
    try {
      setTasks(await fetchTasks(project.id));
      setProjectEvents(await fetchProjectDeploymentHistory(project.id));
    } catch (loadError: unknown) {
      setProjectEvents([]);
      setError(loadError instanceof Error ? loadError.message : "Project deployment history could not be loaded.");
    }
  }

  async function handleSelectTask(task: TaskRecord): Promise<void> {
    if (!selectedProject) {
      return;
    }
    setError(null);
    setSelectedTask(task);
    try {
      setTaskEvents(await fetchTaskDeploymentHistory(selectedProject.id, task.id));
      setProjectEvents(await fetchProjectDeploymentHistory(selectedProject.id));
    } catch (loadError: unknown) {
      setTaskEvents([]);
      setError(loadError instanceof Error ? loadError.message : "Deployment history could not be loaded.");
    }
  }

  async function handleRefresh(): Promise<void> {
    if (selectedTask) {
      await handleSelectTask(selectedTask);
      return;
    }
    if (selectedProject) {
      await handleSelectProject(selectedProject);
      return;
    }
    await loadProjects();
  }

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <section aria-labelledby="history-projects-heading">
        <div className="flex items-center justify-between gap-3">
          <h3 id="history-projects-heading" className="text-base font-semibold">
            History projects
          </h3>
          <button
            type="button"
            onClick={() => void handleRefresh()}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
          >
            Refresh history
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

      <section aria-labelledby="history-tasks-heading">
        <h3 id="history-tasks-heading" className="text-base font-semibold">
          History tasks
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
        aria-labelledby="task-history-heading"
        className="lg:col-span-2 rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <h3 id="task-history-heading" className="text-base font-semibold">
          Task deployment history
        </h3>
        {!selectedTask ? (
          <p className="mt-3 text-sm text-stone-600">Select a task to view deployment history.</p>
        ) : null}
        {selectedTask && taskEvents.length === 0 && !error ? (
          <p className="mt-3 text-sm text-stone-600">No deployment history yet for {selectedTask.title}.</p>
        ) : null}
        {taskEvents.length > 0 ? (
          <ul className="mt-3 grid gap-2">
            {taskEvents.map((event) => (
              <li key={event.id} className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm">
                <p className="font-medium">
                  {formatDeploymentEvent(event.event)} · {event.status} · {event.createdAt}
                </p>
                <p className="mt-1 break-words text-stone-600">{event.detail}</p>
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      <section
        aria-labelledby="project-history-heading"
        className="lg:col-span-2 rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <h3 id="project-history-heading" className="text-base font-semibold">
          Project deployment history
        </h3>
        {!selectedProject ? (
          <p className="mt-3 text-sm text-stone-600">Select a project to view deployment history.</p>
        ) : null}
        {selectedProject && projectEvents.length === 0 && !error ? (
          <p className="mt-3 text-sm text-stone-600">No deployment history yet for {selectedProject.name}.</p>
        ) : null}
        {projectEvents.length > 0 ? (
          <ul className="mt-3 grid gap-2">
            {projectEvents.map((event) => (
              <li key={event.id} className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm">
                <p className="font-medium">
                  {formatDeploymentEvent(event.event)} · {event.status} · {event.createdAt}
                </p>
                <p className="mt-1 break-words text-stone-600">{event.detail}</p>
              </li>
            ))}
          </ul>
        ) : null}
      </section>
    </div>
  );
}
