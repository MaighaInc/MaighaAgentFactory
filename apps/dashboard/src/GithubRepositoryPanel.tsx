import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  createProjectGithubRepository,
  fetchGithubStatus,
  fetchProjectGithubRepository,
  formatGithubFlag,
  linkProjectGithubRepository,
  type GithubRepositoryRecord,
  type GithubStatusRecord,
} from "./githubRepository";
import { fetchProjects, type ProjectRecord } from "./projects";

export function GithubRepositoryPanel() {
  const [status, setStatus] = useState<GithubStatusRecord | null>(null);
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [selectedProject, setSelectedProject] = useState<ProjectRecord | null>(null);
  const [repository, setRepository] = useState<GithubRepositoryRecord | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [owner, setOwner] = useState("MaighaInc");
  const [name, setName] = useState("");
  const [createName, setCreateName] = useState("");
  const [createPrivate, setCreatePrivate] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setStatus(await fetchGithubStatus());
      setProjects(await fetchProjects());
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "GitHub status could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleSelectProject(project: ProjectRecord): Promise<void> {
    setError(null);
    setSelectedProject(project);
    setLoaded(false);
    try {
      setRepository(await fetchProjectGithubRepository(project.id));
      setLoaded(true);
    } catch (loadError: unknown) {
      setRepository(null);
      setLoaded(false);
      setError(loadError instanceof Error ? loadError.message : "Linked GitHub repository could not be loaded.");
    }
  }

  async function handleRefresh(): Promise<void> {
    setError(null);
    try {
      setStatus(await fetchGithubStatus());
      setProjects(await fetchProjects());
      if (selectedProject) {
        setRepository(await fetchProjectGithubRepository(selectedProject.id));
        setLoaded(true);
      }
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "GitHub status could not be refreshed.");
    }
  }

  async function handleLink(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!selectedProject) {
      return;
    }
    setSaving(true);
    setError(null);
    try {
      setRepository(await linkProjectGithubRepository(selectedProject.id, owner.trim(), name.trim()));
      setLoaded(true);
    } catch (linkError: unknown) {
      setError(linkError instanceof Error ? linkError.message : "GitHub repository could not be linked.");
      try {
        setRepository(await fetchProjectGithubRepository(selectedProject.id));
        setLoaded(true);
      } catch {
        setRepository(null);
        setLoaded(false);
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleCreate(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!selectedProject) {
      return;
    }
    setSaving(true);
    setError(null);
    try {
      setRepository(await createProjectGithubRepository(selectedProject.id, createName.trim(), createPrivate));
      setLoaded(true);
    } catch (createError: unknown) {
      setError(createError instanceof Error ? createError.message : "GitHub repository could not be created.");
      try {
        setRepository(await fetchProjectGithubRepository(selectedProject.id));
        setLoaded(true);
      } catch {
        setRepository(null);
        setLoaded(false);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-4 grid gap-6">
      <section aria-labelledby="github-status-heading" className="rounded-lg border border-stone-200 bg-stone-50 p-4">
        <div className="flex items-center justify-between gap-3">
          <h3 id="github-status-heading" className="text-base font-semibold">
            GitHub connection
          </h3>
          <button
            type="button"
            onClick={() => void handleRefresh()}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
          >
            Refresh GitHub
          </button>
        </div>
        {loading ? <p className="mt-3 text-sm text-stone-600">Loading GitHub status…</p> : null}
        {error ? (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}
        {status ? (
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Owner</dt>
              <dd className="text-sm font-medium">{status.owner}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">API URL</dt>
              <dd className="break-all text-sm font-medium">{status.apiUrl}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Token configured</dt>
              <dd className="text-sm font-medium">{formatGithubFlag(status.tokenConfigured)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Login</dt>
              <dd className="text-sm font-medium">{status.login ?? "Not signed in"}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Ready</dt>
              <dd className="text-sm font-medium">{formatGithubFlag(status.ready)}</dd>
            </div>
          </dl>
        ) : null}
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section aria-labelledby="github-projects-heading">
          <h3 id="github-projects-heading" className="text-base font-semibold">
            GitHub projects
          </h3>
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

        <section
          aria-labelledby="github-repository-heading"
          className="rounded-lg border border-stone-200 bg-stone-50 p-4"
        >
          <h3 id="github-repository-heading" className="text-base font-semibold">
            Linked repository
          </h3>
          {!selectedProject ? (
            <p className="mt-3 text-sm text-stone-600">Select a project to view its linked GitHub repository.</p>
          ) : null}
          {selectedProject && loaded && !repository ? (
            <p className="mt-3 text-sm text-stone-600">No GitHub repository is linked to {selectedProject.name}.</p>
          ) : null}
          {repository ? (
            <dl className="mt-3 grid gap-3">
              <div>
                <dt className="text-xs uppercase tracking-wide text-stone-500">Full name</dt>
                <dd className="break-all text-sm font-medium">{repository.fullName}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-stone-500">Owner</dt>
                <dd className="text-sm font-medium">{repository.owner}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-stone-500">Name</dt>
                <dd className="text-sm font-medium">{repository.name}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-stone-500">URL</dt>
                <dd className="break-all text-sm font-medium">{repository.htmlUrl}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-stone-500">Default branch</dt>
                <dd className="text-sm font-medium">{repository.defaultBranch}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-stone-500">Private</dt>
                <dd className="text-sm font-medium">{formatGithubFlag(repository.private)}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-stone-500">Linked</dt>
                <dd className="text-sm font-medium">{repository.createdAt}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-stone-500">Updated</dt>
                <dd className="text-sm font-medium">{repository.updatedAt}</dd>
              </div>
            </dl>
          ) : null}
          {selectedProject && loaded && !repository ? (
            <div className="mt-4 grid gap-4">
              <form className="grid gap-2" onSubmit={(event) => void handleLink(event)}>
                <label className="text-sm font-medium" htmlFor="github-owner">
                  Repository owner
                </label>
                <input
                  id="github-owner"
                  value={owner}
                  onChange={(event) => setOwner(event.target.value)}
                  className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm"
                />
                <label className="text-sm font-medium" htmlFor="github-name">
                  Repository name
                </label>
                <input
                  id="github-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  disabled={saving}
                  className="w-fit rounded-md bg-stone-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-50"
                >
                  {saving ? "Linking repository…" : "Link repository"}
                </button>
              </form>
              <form className="grid gap-2" onSubmit={(event) => void handleCreate(event)}>
                <label className="text-sm font-medium" htmlFor="github-create-name">
                  New repository name
                </label>
                <input
                  id="github-create-name"
                  value={createName}
                  onChange={(event) => setCreateName(event.target.value)}
                  className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm"
                />
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={createPrivate}
                    onChange={(event) => setCreatePrivate(event.target.checked)}
                  />
                  Create private repository
                </label>
                <button
                  type="submit"
                  disabled={saving}
                  className="w-fit rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium disabled:opacity-50"
                >
                  {saving ? "Creating repository…" : "Create repository"}
                </button>
              </form>
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
