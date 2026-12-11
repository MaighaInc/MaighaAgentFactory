import { useCallback, useEffect, useState } from "react";
import { fetchProjects, type ProjectRecord } from "./projects";
import {
  fetchTaskQueueProjectItemsView,
  formatTaskQueueProjectItems,
  formatTaskQueueProjectItemsFlag,
  formatTaskQueueProjectItemsLabel,
  type TaskQueueProjectItemsView,
} from "./taskQueueProjectItems";

export function TaskQueueProjectItemsPanel() {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [selectedProject, setSelectedProject] = useState<ProjectRecord | null>(null);
  const [status, setStatus] = useState<TaskQueueProjectItemsView | null>(null);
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
    try {
      setStatus(await fetchTaskQueueProjectItemsView(project.id));
    } catch (loadError: unknown) {
      setStatus(null);
      setError(loadError instanceof Error ? loadError.message : "Project workflow queue items could not be loaded.");
    }
  }

  async function handleRefresh(): Promise<void> {
    try {
      setError(null);
      const nextProjects = await fetchProjects();
      setProjects(nextProjects);
      if (!selectedProject) {
        return;
      }
      const current = nextProjects.find((project) => project.id === selectedProject.id) ?? selectedProject;
      setSelectedProject(current);
      setStatus(await fetchTaskQueueProjectItemsView(current.id));
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Project workflow queue items could not be loaded.");
    }
  }

  return (
    <div className="mt-8 grid gap-6">
      <section aria-labelledby="task-queue-project-items-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="task-queue-project-items-heading" className="text-base font-semibold">
            Project workflow queue items
          </h3>
          <button
            type="button"
            onClick={() => void handleRefresh()}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
          >
            Refresh project workflow queue items
          </button>
        </div>
        <p className="mt-2 text-sm text-stone-600">
          Workflow queue items for a selected project are listed in submission order.
        </p>
        {loading ? <p className="mt-3 text-sm text-stone-600">Loading project workflow queue items…</p> : null}
        {error ? (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}
      </section>

      <section aria-labelledby="task-queue-project-items-projects-heading">
        <h3 id="task-queue-project-items-projects-heading" className="text-base font-semibold">
          Project workflow queue item projects
        </h3>
        <ul className="mt-3 grid gap-2">
          {projects.map((project) => (
            <li key={project.id}>
              <button
                type="button"
                onClick={() => void handleSelectProject(project)}
                className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-left text-sm"
              >
                {project.name}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="task-queue-project-items-detail-heading"
        className="rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <h3 id="task-queue-project-items-detail-heading" className="text-base font-semibold">
          Project workflow queue items details
        </h3>
        {status ? (
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Has items</dt>
              <dd className="text-sm font-medium">{formatTaskQueueProjectItemsFlag(status.hasItems)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Reason</dt>
              <dd className="text-sm font-medium">{status.reason}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Project</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueProjectItemsLabel(status.projectId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Item count</dt>
              <dd className="text-sm font-medium">{status.itemCount}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Queued count</dt>
              <dd className="text-sm font-medium">{status.queuedCount}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Running count</dt>
              <dd className="text-sm font-medium">{status.runningCount}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Completed count</dt>
              <dd className="text-sm font-medium">{status.completedCount}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Failed count</dt>
              <dd className="text-sm font-medium">{status.failedCount}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs uppercase tracking-wide text-stone-500">Queue items</dt>
              <dd className="whitespace-pre-wrap break-all text-sm font-medium">{formatTaskQueueProjectItems(status.items)}</dd>
            </div>
          </dl>
        ) : null}
      </section>
    </div>
  );
}
