import { useCallback, useEffect, useState } from "react";
import {
  fetchTaskGithubBranch,
  fetchTaskGithubPullRequest,
  openTaskGithubPullRequest,
  publishTaskGithubBranch,
  type GithubBranchRecord,
  type GithubPullRequestRecord,
} from "./githubPublication";
import { fetchProjects, type ProjectRecord } from "./projects";
import { fetchTasks, type TaskRecord } from "./tasks";

export function GithubPublicationPanel() {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [selectedProject, setSelectedProject] = useState<ProjectRecord | null>(null);
  const [tasks, setTasks] = useState<TaskRecord[]>([]);
  const [selectedTask, setSelectedTask] = useState<TaskRecord | null>(null);
  const [branch, setBranch] = useState<GithubBranchRecord | null>(null);
  const [pullRequest, setPullRequest] = useState<GithubPullRequestRecord | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState(false);
  const [opening, setOpening] = useState(false);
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

  async function loadPublication(projectId: string, taskId: string): Promise<void> {
    const [published, opened] = await Promise.all([
      fetchTaskGithubBranch(projectId, taskId),
      fetchTaskGithubPullRequest(projectId, taskId),
    ]);
    setBranch(published);
    setPullRequest(opened);
    setLoaded(true);
  }

  async function handleSelectProject(project: ProjectRecord): Promise<void> {
    setError(null);
    setSelectedProject(project);
    setSelectedTask(null);
    setBranch(null);
    setPullRequest(null);
    setLoaded(false);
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
    setLoaded(false);
    try {
      await loadPublication(selectedProject.id, task.id);
    } catch (loadError: unknown) {
      setBranch(null);
      setPullRequest(null);
      setLoaded(false);
      setError(loadError instanceof Error ? loadError.message : "GitHub publication status could not be loaded.");
    }
  }

  async function handleRefresh(): Promise<void> {
    if (selectedProject && selectedTask) {
      setError(null);
      try {
        await loadPublication(selectedProject.id, selectedTask.id);
      } catch (loadError: unknown) {
        setError(loadError instanceof Error ? loadError.message : "GitHub publication status could not be refreshed.");
      }
      return;
    }
    await loadProjects();
  }

  async function handlePublish(): Promise<void> {
    if (!selectedProject || !selectedTask) {
      return;
    }
    setPublishing(true);
    setError(null);
    try {
      setBranch(await publishTaskGithubBranch(selectedProject.id, selectedTask.id));
      setPullRequest(await fetchTaskGithubPullRequest(selectedProject.id, selectedTask.id));
      setLoaded(true);
    } catch (publishError: unknown) {
      setError(publishError instanceof Error ? publishError.message : "Feature branch could not be published.");
      try {
        await loadPublication(selectedProject.id, selectedTask.id);
      } catch {
        setBranch(null);
        setPullRequest(null);
        setLoaded(false);
      }
    } finally {
      setPublishing(false);
    }
  }

  async function handleOpenPullRequest(): Promise<void> {
    if (!selectedProject || !selectedTask) {
      return;
    }
    setOpening(true);
    setError(null);
    try {
      setPullRequest(await openTaskGithubPullRequest(selectedProject.id, selectedTask.id));
      setBranch(await fetchTaskGithubBranch(selectedProject.id, selectedTask.id));
      setLoaded(true);
    } catch (openError: unknown) {
      setError(openError instanceof Error ? openError.message : "Pull request could not be opened.");
      try {
        await loadPublication(selectedProject.id, selectedTask.id);
      } catch {
        setBranch(null);
        setPullRequest(null);
        setLoaded(false);
      }
    } finally {
      setOpening(false);
    }
  }

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <section aria-labelledby="github-publication-projects-heading">
        <div className="flex items-center justify-between gap-3">
          <h3 id="github-publication-projects-heading" className="text-base font-semibold">
            Publication projects
          </h3>
          <button
            type="button"
            onClick={() => void handleRefresh()}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
          >
            Refresh GitHub publication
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

      <section aria-labelledby="github-publication-tasks-heading">
        <h3 id="github-publication-tasks-heading" className="text-base font-semibold">
          Publication tasks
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
        aria-labelledby="github-branch-heading"
        className="rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="github-branch-heading" className="text-base font-semibold">
            Published feature branch
          </h3>
          <button
            type="button"
            onClick={() => void handlePublish()}
            disabled={!selectedTask || publishing || opening}
            className="rounded-md bg-stone-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {publishing ? "Publishing branch…" : "Publish feature branch"}
          </button>
        </div>
        {!selectedTask ? (
          <p className="mt-3 text-sm text-stone-600">
            Select a task to view published feature branch and pull request status.
          </p>
        ) : null}
        {selectedTask && loaded && !branch ? (
          <p className="mt-3 text-sm text-stone-600">No feature branch is published for {selectedTask.title}.</p>
        ) : null}
        {branch ? (
          <dl className="mt-3 grid gap-3">
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Branch</dt>
              <dd className="break-all text-sm font-medium">{branch.branch}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Commit</dt>
              <dd className="break-all text-sm font-medium">{branch.commit}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Remote URL</dt>
              <dd className="break-all text-sm font-medium">{branch.remoteUrl}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Published</dt>
              <dd className="text-sm font-medium">{branch.createdAt}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Updated</dt>
              <dd className="text-sm font-medium">{branch.updatedAt}</dd>
            </div>
          </dl>
        ) : null}
      </section>

      <section
        aria-labelledby="github-pull-request-heading"
        className="rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="github-pull-request-heading" className="text-base font-semibold">
            Pull request
          </h3>
          <button
            type="button"
            onClick={() => void handleOpenPullRequest()}
            disabled={!selectedTask || publishing || opening}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium disabled:opacity-50"
          >
            {opening ? "Opening pull request…" : "Open pull request"}
          </button>
        </div>
        {selectedTask && loaded && !pullRequest ? (
          <p className="mt-3 text-sm text-stone-600">No pull request is open for {selectedTask.title}.</p>
        ) : null}
        {pullRequest ? (
          <dl className="mt-3 grid gap-3">
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Number</dt>
              <dd className="text-sm font-medium">{pullRequest.number}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Title</dt>
              <dd className="break-all text-sm font-medium">{pullRequest.title}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">URL</dt>
              <dd className="break-all text-sm font-medium">{pullRequest.htmlUrl}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">State</dt>
              <dd className="text-sm font-medium">{pullRequest.state}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Head</dt>
              <dd className="break-all text-sm font-medium">{pullRequest.head}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Base</dt>
              <dd className="text-sm font-medium">{pullRequest.base}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Commit</dt>
              <dd className="break-all text-sm font-medium">{pullRequest.commit}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Opened</dt>
              <dd className="text-sm font-medium">{pullRequest.createdAt}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Updated</dt>
              <dd className="text-sm font-medium">{pullRequest.updatedAt}</dd>
            </div>
          </dl>
        ) : null}
      </section>
    </div>
  );
}
