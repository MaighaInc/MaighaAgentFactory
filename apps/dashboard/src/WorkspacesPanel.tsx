import { useCallback, useEffect, useState } from "react";
import { fetchProjects, type ProjectRecord } from "./projects";
import {
  fetchAllWorkspaces,
  fetchProjectWorkspaces,
  fetchWorkspaceFiles,
  formatWorkspaceFlag,
  type WorkspaceSummaryRecord,
} from "./workspaces";

export function WorkspacesPanel() {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [selectedProject, setSelectedProject] = useState<ProjectRecord | null>(null);
  const [workspaces, setWorkspaces] = useState<WorkspaceSummaryRecord[]>([]);
  const [selectedWorkspace, setSelectedWorkspace] = useState<WorkspaceSummaryRecord | null>(null);
  const [files, setFiles] = useState<string[]>([]);
  const [showingAll, setShowingAll] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setProjects(await fetchProjects());
      setWorkspaces(await fetchAllWorkspaces());
      setShowingAll(true);
      setSelectedProject(null);
      setSelectedWorkspace(null);
      setFiles([]);
      setLoaded(true);
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Isolated workspaces could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  async function handleSelectProject(project: ProjectRecord): Promise<void> {
    setError(null);
    setSelectedProject(project);
    setSelectedWorkspace(null);
    setFiles([]);
    setLoaded(false);
    setShowingAll(false);
    try {
      setWorkspaces(await fetchProjectWorkspaces(project.id));
      setLoaded(true);
    } catch (loadError: unknown) {
      setWorkspaces([]);
      setLoaded(false);
      setError(loadError instanceof Error ? loadError.message : "Project workspaces could not be loaded.");
    }
  }

  async function handleSelectWorkspace(workspace: WorkspaceSummaryRecord): Promise<void> {
    setError(null);
    setSelectedWorkspace(workspace);
    try {
      setFiles(await fetchWorkspaceFiles(workspace.projectId, workspace.taskId));
    } catch (loadError: unknown) {
      setFiles([]);
      setError(loadError instanceof Error ? loadError.message : "Workspace files could not be loaded.");
    }
  }

  async function handleRefresh(): Promise<void> {
    if (selectedProject) {
      await handleSelectProject(selectedProject);
      return;
    }
    await loadAll();
  }

  function projectName(projectId: string): string {
    return projects.find((project) => project.id === projectId)?.name ?? projectId;
  }

  return (
    <div className="mt-8 grid gap-6">
      <section aria-labelledby="workspace-projects-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="workspace-projects-heading" className="text-base font-semibold">
            Isolated workspaces
          </h3>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void loadAll()}
              className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
            >
              Show all workspaces
            </button>
            <button
              type="button"
              onClick={() => void handleRefresh()}
              className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
            >
              Refresh workspaces
            </button>
          </div>
        </div>
        <p className="mt-2 text-sm text-stone-600">
          Each generated task workspace stays isolated to its project.
        </p>
        {loading ? <p className="mt-3 text-sm text-stone-600">Loading workspaces…</p> : null}
        {error ? (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}
        {!loading && projects.length === 0 ? (
          <p className="mt-3 text-sm text-stone-600">No projects yet. Create a project first.</p>
        ) : null}
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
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
        aria-labelledby="workspace-list-heading"
        className="rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <h3 id="workspace-list-heading" className="text-base font-semibold">
          {showingAll ? "All project workspaces" : `Workspaces for ${selectedProject?.name ?? "the selected project"}`}
        </h3>
        {loaded && workspaces.length === 0 && showingAll ? (
          <p className="mt-3 text-sm text-stone-600">No isolated workspaces yet.</p>
        ) : null}
        {loaded && workspaces.length === 0 && selectedProject ? (
          <p className="mt-3 text-sm text-stone-600">No isolated workspaces for {selectedProject.name}.</p>
        ) : null}
        {workspaces.length > 0 ? (
          <ul className="mt-3 grid gap-2">
            {workspaces.map((workspace) => (
              <li key={`${workspace.projectId}/${workspace.taskId}`}>
                <button
                  type="button"
                  onClick={() => void handleSelectWorkspace(workspace)}
                  className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-left"
                >
                  <span className="block text-sm font-medium">{projectName(workspace.projectId)}</span>
                  <span className="block break-all text-xs text-stone-500">{workspace.taskId}</span>
                  <span className="block break-all text-xs text-stone-500">{workspace.workspacePath}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      <section
        aria-labelledby="workspace-detail-heading"
        className="rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <h3 id="workspace-detail-heading" className="text-base font-semibold">
          Workspace details
        </h3>
        {!selectedWorkspace ? (
          <p className="mt-3 text-sm text-stone-600">Select a workspace to view its isolated path and files.</p>
        ) : (
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Project</dt>
              <dd className="text-sm font-medium">{projectName(selectedWorkspace.projectId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Project id</dt>
              <dd className="break-all text-sm font-medium">{selectedWorkspace.projectId}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Task id</dt>
              <dd className="break-all text-sm font-medium">{selectedWorkspace.taskId}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">File count</dt>
              <dd className="text-sm font-medium">{selectedWorkspace.fileCount}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Git initialized</dt>
              <dd className="text-sm font-medium">{formatWorkspaceFlag(selectedWorkspace.gitInitialized)}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs uppercase tracking-wide text-stone-500">Workspace path</dt>
              <dd className="break-all text-sm font-medium">{selectedWorkspace.workspacePath}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs uppercase tracking-wide text-stone-500">Files</dt>
              <dd className="text-sm font-medium">
                {files.length === 0 ? "No workspace files." : files.join(", ")}
              </dd>
            </div>
          </dl>
        )}
      </section>
    </div>
  );
}
