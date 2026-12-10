import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  createProject,
  fetchProject,
  fetchProjects,
  type ProjectRecord,
} from "./projects";

export function ProjectsPanel() {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [selected, setSelected] = useState<ProjectRecord | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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
    } catch (detailError: unknown) {
      setError(detailError instanceof Error ? detailError.message : "Project details could not be loaded.");
    }
  }

  return (
    <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <section aria-labelledby="create-project-heading">
        <h3 id="create-project-heading" className="text-base font-semibold">
          Create project
        </h3>
        <form className="mt-3 grid gap-3" onSubmit={(event) => void handleCreate(event)}>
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
    </div>
  );
}
