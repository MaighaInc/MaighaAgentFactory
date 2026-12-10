import { useCallback, useEffect, useState } from "react";
import { fetchProjects, type ProjectRecord } from "./projects";
import { fetchTasks, type TaskRecord } from "./tasks";
import { fetchTaskWorkflow } from "./workflows";
import {
  fetchWorkflowQueue,
  fetchWorkflowQueueItem,
  formatWorkflowQueueStatus,
  processWorkflowQueue,
  queueWorkflow,
  type WorkflowQueueRecord,
} from "./workflowQueue";

export function WorkflowQueuePanel() {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [selectedProject, setSelectedProject] = useState<ProjectRecord | null>(null);
  const [tasks, setTasks] = useState<TaskRecord[]>([]);
  const [selectedTask, setSelectedTask] = useState<TaskRecord | null>(null);
  const [items, setItems] = useState<WorkflowQueueRecord[]>([]);
  const [selectedItem, setSelectedItem] = useState<WorkflowQueueRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setProjects(await fetchProjects());
      setItems(await fetchWorkflowQueue());
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Queued workflow executions could not be loaded.");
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
    setSelectedTask(null);
    try {
      setTasks(await fetchTasks(project.id));
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Tasks could not be loaded.");
    }
  }

  async function handleSelectItem(item: WorkflowQueueRecord): Promise<void> {
    setError(null);
    try {
      setSelectedItem(await fetchWorkflowQueueItem(item.id));
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Queued workflow execution could not be loaded.");
    }
  }

  async function refreshQueue(selectedId?: string): Promise<void> {
    const loaded = await fetchWorkflowQueue();
    setItems(loaded);
    if (selectedId) {
      const current = loaded.find((item) => item.id === selectedId);
      setSelectedItem(current ? await fetchWorkflowQueueItem(current.id) : null);
    }
  }

  async function handleQueue(): Promise<void> {
    if (!selectedProject || !selectedTask) {
      return;
    }
    setWorking(true);
    setError(null);
    try {
      const workflow = await fetchTaskWorkflow(selectedProject.id, selectedTask.id);
      if (!workflow) {
        setError("Create a workflow before queueing it.");
        return;
      }
      const queued = await queueWorkflow(workflow.id);
      await refreshQueue(queued[0]?.id);
    } catch (queueError: unknown) {
      setError(queueError instanceof Error ? queueError.message : "Workflow could not be queued.");
      try {
        await refreshQueue(selectedItem?.id);
      } catch {
        setItems([]);
      }
    } finally {
      setWorking(false);
    }
  }

  async function handleProcess(all: boolean): Promise<void> {
    setWorking(true);
    setError(null);
    try {
      setItems(await processWorkflowQueue(all));
      if (selectedItem) {
        setSelectedItem(await fetchWorkflowQueueItem(selectedItem.id));
      }
    } catch (processError: unknown) {
      setError(processError instanceof Error ? processError.message : "Queued workflows could not be processed.");
      try {
        await refreshQueue(selectedItem?.id);
      } catch {
        setItems([]);
      }
    } finally {
      setWorking(false);
    }
  }

  function projectName(projectId: string): string {
    return projects.find((project) => project.id === projectId)?.name ?? projectId;
  }

  return (
    <div className="mt-8 grid gap-6">
      <section aria-labelledby="workflow-queue-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="workflow-queue-heading" className="text-base font-semibold">
            Queued workflow executions
          </h3>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void load()}
              className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
            >
              Refresh workflow queue
            </button>
            <button
              type="button"
              onClick={() => void handleProcess(false)}
              disabled={working}
              className="rounded-md bg-stone-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-50"
            >
              {working ? "Processing queue…" : "Process next queued workflow"}
            </button>
            <button
              type="button"
              onClick={() => void handleProcess(true)}
              disabled={working}
              className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium disabled:opacity-50"
            >
              Process all queued workflows
            </button>
          </div>
        </div>
        <p className="mt-2 text-sm text-stone-600">
          Queued workflows stay queued until the queue is processed, in submission order.
        </p>
        {loading ? <p className="mt-3 text-sm text-stone-600">Loading workflow queue…</p> : null}
        {error ? (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}
        {!loading && items.length === 0 ? (
          <p className="mt-3 text-sm text-stone-600">No queued workflow executions.</p>
        ) : null}
        {items.length > 0 ? (
          <ul className="mt-3 grid gap-2">
            {items.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => void handleSelectItem(item)}
                  className="w-full rounded-md border border-stone-300 bg-stone-50 px-3 py-2 text-left"
                >
                  <span className="block text-sm font-medium">{projectName(item.projectId)}</span>
                  <span className="block text-xs text-stone-500">
                    {formatWorkflowQueueStatus(item.status)} · {item.workflowId}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section aria-labelledby="workflow-queue-projects-heading">
          <h3 id="workflow-queue-projects-heading" className="text-base font-semibold">
            Queue projects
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

        <section aria-labelledby="workflow-queue-tasks-heading">
          <h3 id="workflow-queue-tasks-heading" className="text-base font-semibold">
            Queue tasks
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
                      onClick={() => setSelectedTask(task)}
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
          <button
            type="button"
            onClick={() => void handleQueue()}
            disabled={!selectedTask || working}
            className="mt-3 rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium disabled:opacity-50"
          >
            Queue workflow
          </button>
        </section>
      </div>

      <section
        aria-labelledby="workflow-queue-detail-heading"
        className="rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <h3 id="workflow-queue-detail-heading" className="text-base font-semibold">
          Queued execution details
        </h3>
        {!selectedItem ? (
          <p className="mt-3 text-sm text-stone-600">Select a queued workflow execution to view its status.</p>
        ) : (
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Project</dt>
              <dd className="text-sm font-medium">{projectName(selectedItem.projectId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Status</dt>
              <dd className="text-sm font-medium">{formatWorkflowQueueStatus(selectedItem.status)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Workflow</dt>
              <dd className="break-all text-sm font-medium">{selectedItem.workflowId}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Task</dt>
              <dd className="break-all text-sm font-medium">{selectedItem.taskId}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Result</dt>
              <dd className="text-sm font-medium">{selectedItem.resultStatus ?? "Not recorded"}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Error</dt>
              <dd className="break-all text-sm font-medium">{selectedItem.error ?? "None"}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Queued</dt>
              <dd className="text-sm font-medium">{selectedItem.createdAt}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Started</dt>
              <dd className="text-sm font-medium">{selectedItem.startedAt ?? "Not started"}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Finished</dt>
              <dd className="text-sm font-medium">{selectedItem.finishedAt ?? "Not finished"}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Updated</dt>
              <dd className="text-sm font-medium">{selectedItem.updatedAt}</dd>
            </div>
          </dl>
        )}
      </section>
    </div>
  );
}
