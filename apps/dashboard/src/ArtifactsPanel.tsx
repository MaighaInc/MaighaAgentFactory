import { useCallback, useEffect, useState } from "react";
import { fetchTaskArtifacts, type GeneratedArtifact } from "./artifacts";
import { fetchProjects, type ProjectRecord } from "./projects";
import { fetchTasks, type TaskRecord } from "./tasks";

export function ArtifactsPanel() {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [selectedProject, setSelectedProject] = useState<ProjectRecord | null>(null);
  const [tasks, setTasks] = useState<TaskRecord[]>([]);
  const [selectedTask, setSelectedTask] = useState<TaskRecord | null>(null);
  const [artifacts, setArtifacts] = useState<GeneratedArtifact[]>([]);
  const [selectedArtifact, setSelectedArtifact] = useState<GeneratedArtifact | null>(null);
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
    setArtifacts([]);
    setSelectedArtifact(null);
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
    setSelectedArtifact(null);
    try {
      const loaded = await fetchTaskArtifacts(selectedProject.id, task.id);
      setArtifacts(loaded);
      setSelectedArtifact(loaded[0] ?? null);
    } catch (loadError: unknown) {
      setArtifacts([]);
      setError(loadError instanceof Error ? loadError.message : "Generated artifacts could not be loaded.");
    }
  }

  async function handleRefresh(): Promise<void> {
    if (selectedTask) {
      await handleSelectTask(selectedTask);
      return;
    }
    await loadProjects();
  }

  return (
    <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <section aria-labelledby="artifact-projects-heading">
        <div className="flex items-center justify-between gap-3">
          <h3 id="artifact-projects-heading" className="text-base font-semibold">
            Projects
          </h3>
          <button
            type="button"
            onClick={() => void handleRefresh()}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
          >
            Refresh artifacts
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

      <section aria-labelledby="artifact-tasks-heading">
        <h3 id="artifact-tasks-heading" className="text-base font-semibold">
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

      <section aria-labelledby="artifact-list-heading">
        <h3 id="artifact-list-heading" className="text-base font-semibold">
          Generated artifacts
        </h3>
        {!selectedTask ? (
          <p className="mt-3 text-sm text-stone-600">Select a task to view generated artifacts.</p>
        ) : null}
        {selectedTask && artifacts.length === 0 && !error ? (
          <p className="mt-3 text-sm text-stone-600">No generated artifacts yet for {selectedTask.title}.</p>
        ) : null}
        {artifacts.length > 0 ? (
          <ul className="mt-3 grid gap-2">
            {artifacts.map((artifact) => (
              <li key={artifact.name}>
                <button
                  type="button"
                  onClick={() => setSelectedArtifact(artifact)}
                  className="w-full rounded-md border border-stone-300 bg-stone-50 px-3 py-2 text-left"
                >
                  <span className="block text-sm font-medium">{artifact.name}</span>
                  <span className="block text-xs text-stone-500">{artifact.source}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      <section
        aria-labelledby="artifact-detail-heading"
        className="rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <h3 id="artifact-detail-heading" className="text-base font-semibold">
          Artifact content
        </h3>
        {selectedArtifact ? (
          <div className="mt-3">
            <p className="text-sm font-medium">{selectedArtifact.name}</p>
            <pre className="mt-2 max-h-96 overflow-auto whitespace-pre-wrap break-words rounded-md border border-stone-300 bg-white p-3 text-xs">
              {selectedArtifact.content}
            </pre>
          </div>
        ) : (
          <p className="mt-3 text-sm text-stone-600">Select an artifact to view its content.</p>
        )}
      </section>
    </div>
  );
}
