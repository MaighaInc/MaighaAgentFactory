import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  createProject,
  fetchProject,
  fetchProjects,
  type ProjectRecord,
} from "./projects";
import {
  createTask,
  fetchTasks,
  taskStatuses,
  updateTaskStatus,
  type TaskRecord,
  type TaskStatus,
} from "./tasks";

export function ProjectsPanel({ canOperate = true }: { canOperate?: boolean } = {}) {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [selected, setSelected] = useState<ProjectRecord | null>(null);
  const [tasks, setTasks] = useState<TaskRecord[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDescription, setTaskDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingTask, setSavingTask] = useState(false);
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

  async function loadTasks(projectId: string): Promise<void> {
    setTasks(await fetchTasks(projectId));
  }

  async function handleCreate(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const created = await createProject({ name, description });
      setName("");
      setDescription("");
      setProjects(await fetchProjects());
      setSelected(await fetchProject(created.id));
      await loadTasks(created.id);
    } catch (createError: unknown) {
      setError(createError instanceof Error ? createError.message : "Project could not be created.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSelect(id: string): Promise<void> {
    setError(null);
    try {
      setSelected(await fetchProject(id));
      await loadTasks(id);
    } catch (detailError: unknown) {
      setError(detailError instanceof Error ? detailError.message : "Project details could not be loaded.");
    }
  }

  async function handleCreateTask(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!selected) {
      return;
    }

    setSavingTask(true);
    setError(null);
    try {
      await createTask(selected.id, { title: taskTitle, description: taskDescription });
      setTaskTitle("");
      setTaskDescription("");
      await loadTasks(selected.id);
    } catch (createError: unknown) {
      setError(createError instanceof Error ? createError.message : "Task could not be created.");
    } finally {
      setSavingTask(false);
    }
  }

  async function handleStatusChange(taskId: string, status: TaskStatus): Promise<void> {
    if (!selected) {
      return;
    }

    setError(null);
    try {
      await updateTaskStatus(taskId, status);
      await loadTasks(selected.id);
    } catch (updateError: unknown) {
      setError(updateError instanceof Error ? updateError.message : "Task status could not be updated.");
    }
  }

  return (
    <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      {!canOperate ? (
        <p className="text-sm text-stone-600 lg:col-span-2">
          Your role can view projects and tasks but cannot create or change them.
        </p>
      ) : null}
      <section aria-labelledby="create-project-heading" hidden={!canOperate}>
        <h3 id="create-project-heading" className="text-base font-semibold">
          Create project
        </h3>
        <form className="mt-3 grid gap-3" onSubmit={(event) => void handleCreate(event)} hidden={!canOperate}>
          <label className="grid gap-1 text-sm">
            Name
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="rounded-md border border-stone-300 px-3 py-2"
              name="name"
              required
            />
          </label>
          <label className="grid gap-1 text-sm">
            Description
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="min-h-24 rounded-md border border-stone-300 px-3 py-2"
              name="description"
            />
          </label>
          <button
            type="submit"
            disabled={saving}
            className="w-fit rounded-md bg-stone-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-60"
          >
            {saving ? "Creating…" : "Create project"}
          </button>
        </form>
      </section>

      <section aria-labelledby="project-list-heading">
        <div className="flex items-center justify-between gap-3">
          <h3 id="project-list-heading" className="text-base font-semibold">
            Projects
          </h3>
          <button
            type="button"
            onClick={() => void loadProjects()}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
          >
            Refresh projects
          </button>
        </div>

        {loading ? <p className="mt-3 text-sm text-stone-600">Loading projects…</p> : null}
        {error ? (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}
        {!loading && projects.length === 0 ? (
          <p className="mt-3 text-sm text-stone-600">No projects yet. Create the first project.</p>
        ) : null}

        <ul className="mt-3 grid gap-2">
          {projects.map((project) => (
            <li key={project.id}>
              <button
                type="button"
                onClick={() => void handleSelect(project.id)}
                className="w-full rounded-md border border-stone-300 bg-stone-50 px-3 py-2 text-left"
              >
                <span className="block text-sm font-medium">{project.name}</span>
                <span className="block text-xs text-stone-500">{project.status}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="project-detail-heading" className="lg:col-span-2 rounded-lg border border-stone-200 bg-stone-50 p-4">
        <h3 id="project-detail-heading" className="text-base font-semibold">
          Project details
        </h3>
        {selected ? (
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Name</dt>
              <dd className="text-sm font-medium">{selected.name}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Status</dt>
              <dd className="text-sm font-medium">{selected.status}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs uppercase tracking-wide text-stone-500">Description</dt>
              <dd className="text-sm font-medium">{selected.description || "No description"}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Created</dt>
              <dd className="text-sm font-medium">{selected.createdAt}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Project ID</dt>
              <dd className="break-all text-sm font-medium">{selected.id}</dd>
            </div>
          </dl>
        ) : (
          <p className="mt-3 text-sm text-stone-600">Select a project to view its details.</p>
        )}
      </section>

      <section aria-labelledby="project-tasks-heading" className="lg:col-span-2 rounded-lg border border-stone-200 bg-stone-50 p-4">
        <h3 id="project-tasks-heading" className="text-base font-semibold">
          Development tasks
        </h3>
        {selected ? (
          <>
            <form className="mt-3 grid gap-3" onSubmit={(event) => void handleCreateTask(event)} hidden={!canOperate}>
              <label className="grid gap-1 text-sm">
                Task title
                <input
                  value={taskTitle}
                  onChange={(event) => setTaskTitle(event.target.value)}
                  className="rounded-md border border-stone-300 bg-white px-3 py-2"
                  name="taskTitle"
                  required
                />
              </label>
              <label className="grid gap-1 text-sm">
                Task description
                <textarea
                  value={taskDescription}
                  onChange={(event) => setTaskDescription(event.target.value)}
                  className="min-h-20 rounded-md border border-stone-300 bg-white px-3 py-2"
                  name="taskDescription"
                />
              </label>
              <button
                type="submit"
                disabled={savingTask}
                className="w-fit rounded-md bg-stone-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-60"
              >
                {savingTask ? "Creating…" : "Create task"}
              </button>
            </form>

            {tasks.length === 0 ? (
              <p className="mt-3 text-sm text-stone-600">No tasks yet. Create the first development task.</p>
            ) : (
              <ul className="mt-3 grid gap-2">
                {tasks.map((task) => (
                  <li key={task.id} className="rounded-md border border-stone-300 bg-white px-3 py-2">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-sm font-medium">{task.title}</p>
                        <p className="text-xs text-stone-500">{task.description || "No description"}</p>
                        <p className="mt-1 text-xs font-medium uppercase tracking-wide text-stone-600">
                          Status: {task.status}
                        </p>
                      </div>
                      <label className="grid gap-1 text-sm">
                        Update status
                        <select
                          value={task.status}
                          disabled={!canOperate}
                          onChange={(event) =>
                            void handleStatusChange(task.id, event.target.value as TaskStatus)
                          }
                          className="rounded-md border border-stone-300 bg-white px-3 py-2 disabled:opacity-60"
                          aria-label={`Status for ${task.title}`}
                        >
                          {taskStatuses.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </>
        ) : (
          <p className="mt-3 text-sm text-stone-600">Select a project to create tasks and view task status.</p>
        )}
      </section>
    </div>
  );
}
