import { useCallback, useEffect, useState } from "react";
import { fetchProjects, type ProjectRecord } from "./projects";
import { fetchTasks, type TaskRecord } from "./tasks";
import { fetchTaskWorkflow, type WorkflowRecord } from "./workflows";
import {
  fetchWorkflowRecord,
  formatWorkflowRecordApproval,
  formatWorkflowRecordFlag,
  normalizeWorkflowId,
} from "./workflowRecord";

export function WorkflowRecordPanel() {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [selectedProject, setSelectedProject] = useState<ProjectRecord | null>(null);
  const [tasks, setTasks] = useState<TaskRecord[]>([]);
  const [workflowId, setWorkflowId] = useState("");
  const [record, setRecord] = useState<WorkflowRecord | null>(null);
  const [loaded, setLoaded] = useState(false);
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

  async function loadRecord(id: string): Promise<void> {
    const normalized = normalizeWorkflowId(id);
    if (normalized === "") {
      setRecord(null);
      setLoaded(false);
      setError("Enter a workflow id before loading a workflow record.");
      return;
    }
    setError(null);
    const next = await fetchWorkflowRecord(normalized);
    if (!next) {
      setRecord(null);
      setLoaded(false);
      setError("Workflow record was not found.");
      return;
    }
    setWorkflowId(next.id);
    setRecord(next);
    setLoaded(true);
  }

  async function handleSelectProject(project: ProjectRecord): Promise<void> {
    setError(null);
    setSelectedProject(project);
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
    try {
      const workflow = await fetchTaskWorkflow(selectedProject.id, task.id);
      if (!workflow) {
        setRecord(null);
        setLoaded(false);
        setError("Create a workflow before viewing its record.");
        return;
      }
      setWorkflowId(workflow.id);
      await loadRecord(workflow.id);
    } catch (loadError: unknown) {
      setRecord(null);
      setLoaded(false);
      setError(loadError instanceof Error ? loadError.message : "Workflow record could not be loaded.");
    }
  }

  async function handleLoad(): Promise<void> {
    try {
      await loadRecord(workflowId);
    } catch (loadError: unknown) {
      setRecord(null);
      setLoaded(false);
      setError(loadError instanceof Error ? loadError.message : "Workflow record could not be loaded.");
    }
  }

  async function handleRefresh(): Promise<void> {
    if (normalizeWorkflowId(workflowId) === "" && !loaded) {
      await loadProjects();
      return;
    }
    try {
      await loadRecord(workflowId);
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Workflow record could not be loaded.");
    }
  }

  return (
    <div className="mt-8 grid gap-6">
      <section aria-labelledby="workflow-record-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="workflow-record-heading" className="text-base font-semibold">
            Workflow record
          </h3>
          <button
            type="button"
            onClick={() => void handleRefresh()}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
          >
            Refresh workflow record
          </button>
        </div>
        <p className="mt-2 text-sm text-stone-600">
          A workflow record shows the stored state for one workflow id, including the project, task, retries, and approval.
        </p>
        {loading ? <p className="mt-3 text-sm text-stone-600">Loading projects…</p> : null}
        {error ? (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}
        <form
          className="mt-3 flex flex-wrap items-end gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            void handleLoad();
          }}
        >
          <label className="grid gap-1 text-sm">
            <span className="text-stone-600">Workflow id</span>
            <input
              value={workflowId}
              onChange={(event) => setWorkflowId(event.target.value)}
              className="min-w-72 rounded-md border border-stone-300 bg-white px-3 py-2 text-sm"
            />
          </label>
          <button
            type="submit"
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
          >
            Load workflow record
          </button>
        </form>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section aria-labelledby="workflow-record-projects-heading">
          <h3 id="workflow-record-projects-heading" className="text-base font-semibold">
            Record projects
          </h3>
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

        <section aria-labelledby="workflow-record-tasks-heading">
          <h3 id="workflow-record-tasks-heading" className="text-base font-semibold">
            Record tasks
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
      </div>

      <section
        aria-labelledby="workflow-record-detail-heading"
        className="rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <h3 id="workflow-record-detail-heading" className="text-base font-semibold">
          Workflow record details
        </h3>
        {!loaded ? (
          <p className="mt-3 text-sm text-stone-600">Enter a workflow id to view its record.</p>
        ) : null}
        {record ? (
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">State</dt>
              <dd className="text-sm font-medium">{record.state}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Approval</dt>
              <dd className="text-sm font-medium">{formatWorkflowRecordApproval(record.approvalStatus)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Retry count</dt>
              <dd className="text-sm font-medium">{record.retryCount}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Human intervention</dt>
              <dd className="text-sm font-medium">{formatWorkflowRecordFlag(record.humanInterventionRequired)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Timed out</dt>
              <dd className="text-sm font-medium">{formatWorkflowRecordFlag(record.timedOut)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Updated</dt>
              <dd className="break-all text-sm font-medium">{record.updatedAt}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Project</dt>
              <dd className="break-all text-sm font-medium">{record.projectId}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Task</dt>
              <dd className="break-all text-sm font-medium">{record.taskId}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs uppercase tracking-wide text-stone-500">Workflow</dt>
              <dd className="break-all text-sm font-medium">{record.id}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs uppercase tracking-wide text-stone-500">Created</dt>
              <dd className="break-all text-sm font-medium">{record.createdAt}</dd>
            </div>
          </dl>
        ) : null}
      </section>
    </div>
  );
}
