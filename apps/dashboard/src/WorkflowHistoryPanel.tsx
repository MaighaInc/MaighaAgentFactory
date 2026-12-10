import { useCallback, useEffect, useState } from "react";
import { fetchProjects, type ProjectRecord } from "./projects";
import { fetchTasks, type TaskRecord } from "./tasks";
import { fetchTaskWorkflow } from "./workflows";
import {
  fetchWorkflowHistory,
  formatWorkflowHistoryEvent,
  type WorkflowHistoryEvent,
} from "./workflowHistory";

export function WorkflowHistoryPanel() {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [selectedProject, setSelectedProject] = useState<ProjectRecord | null>(null);
  const [tasks, setTasks] = useState<TaskRecord[]>([]);
  const [selectedTask, setSelectedTask] = useState<TaskRecord | null>(null);
  const [workflowId, setWorkflowId] = useState<string | null>(null);
  const [events, setEvents] = useState<WorkflowHistoryEvent[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<WorkflowHistoryEvent | null>(null);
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

  async function handleSelectProject(project: ProjectRecord): Promise<void> {
    setError(null);
    setSelectedProject(project);
    setSelectedTask(null);
    setWorkflowId(null);
    setEvents([]);
    setSelectedEvent(null);
    setLoaded(false);
    try {
      setTasks(await fetchTasks(project.id));
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Tasks could not be loaded.");
    }
  }

  async function loadHistory(projectId: string, taskId: string): Promise<void> {
    setError(null);
    setSelectedEvent(null);
    const workflow = await fetchTaskWorkflow(projectId, taskId);
    if (!workflow) {
      setWorkflowId(null);
      setEvents([]);
      setLoaded(false);
      setError("Create a workflow before viewing execution history.");
      return;
    }
    const history = await fetchWorkflowHistory(workflow.id);
    setWorkflowId(history.workflowId);
    setEvents(history.events);
    setLoaded(true);
  }

  async function handleSelectTask(task: TaskRecord): Promise<void> {
    if (!selectedProject) {
      return;
    }
    setSelectedTask(task);
    try {
      await loadHistory(selectedProject.id, task.id);
    } catch (loadError: unknown) {
      setEvents([]);
      setLoaded(false);
      setError(loadError instanceof Error ? loadError.message : "Workflow execution history could not be loaded.");
    }
  }

  async function handleRefresh(): Promise<void> {
    if (!selectedProject || !selectedTask) {
      await loadProjects();
      return;
    }
    try {
      await loadHistory(selectedProject.id, selectedTask.id);
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Workflow execution history could not be loaded.");
    }
  }

  return (
    <div className="mt-8 grid gap-6">
      <section aria-labelledby="workflow-history-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="workflow-history-heading" className="text-base font-semibold">
            Workflow execution history
          </h3>
          <button
            type="button"
            onClick={() => void handleRefresh()}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
          >
            Refresh workflow history
          </button>
        </div>
        <p className="mt-2 text-sm text-stone-600">
          Execution history lists workflow events in recorded order, including create, advance, retry, timeout, recovery, and approval.
        </p>
        {loading ? <p className="mt-3 text-sm text-stone-600">Loading projects…</p> : null}
        {error ? (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section aria-labelledby="workflow-history-projects-heading">
          <h3 id="workflow-history-projects-heading" className="text-base font-semibold">
            History projects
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

        <section aria-labelledby="workflow-history-tasks-heading">
          <h3 id="workflow-history-tasks-heading" className="text-base font-semibold">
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
      </div>

      <section
        aria-labelledby="workflow-history-events-heading"
        className="rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <h3 id="workflow-history-events-heading" className="text-base font-semibold">
          Recorded workflow events
        </h3>
        {!selectedTask ? (
          <p className="mt-3 text-sm text-stone-600">Select a task to view workflow execution history.</p>
        ) : null}
        {selectedTask && loaded && events.length === 0 && !error ? (
          <p className="mt-3 text-sm text-stone-600">No workflow execution history yet for {selectedTask.title}.</p>
        ) : null}
        {workflowId ? <p className="mt-3 break-all text-sm text-stone-600">Workflow {workflowId}</p> : null}
        {events.length > 0 ? (
          <ul className="mt-3 grid gap-2">
            {events.map((event) => (
              <li key={event.id}>
                <button
                  type="button"
                  onClick={() => setSelectedEvent(event)}
                  className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-left"
                >
                  <span className="block text-sm font-medium">
                    {formatWorkflowHistoryEvent(event.event)} · {event.fromState} → {event.toState}
                  </span>
                  <span className="block text-xs text-stone-500">{event.createdAt}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      <section
        aria-labelledby="workflow-history-detail-heading"
        className="rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <h3 id="workflow-history-detail-heading" className="text-base font-semibold">
          Workflow event details
        </h3>
        {!selectedEvent ? (
          <p className="mt-3 text-sm text-stone-600">Select a workflow event to view its details.</p>
        ) : (
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Event</dt>
              <dd className="text-sm font-medium">{formatWorkflowHistoryEvent(selectedEvent.event)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Recorded</dt>
              <dd className="text-sm font-medium">{selectedEvent.createdAt}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">From</dt>
              <dd className="text-sm font-medium">{selectedEvent.fromState}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">To</dt>
              <dd className="text-sm font-medium">{selectedEvent.toState}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs uppercase tracking-wide text-stone-500">Detail</dt>
              <dd className="break-words text-sm font-medium">{selectedEvent.detail}</dd>
            </div>
          </dl>
        )}
      </section>
    </div>
  );
}
