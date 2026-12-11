import { useCallback, useEffect, useState } from "react";
import { fetchProjects, type ProjectRecord } from "./projects";
import { fetchTasks, type TaskRecord } from "./tasks";
import { fetchTaskWorkflow } from "./workflows";
import {
  formatTaskRecordedApprovalDecision,
  formatTaskRecordedApprovalDecisionStateLabel,
  formatTaskRecordedApprovalDecisionStatus,
  formatTaskRecordedApprovalDecisionTaskStatus,
  formatTaskRecordedApprovalDecisionWorkflowState,
  toTaskRecordedApprovalDecisionView,
  type TaskRecordedApprovalDecisionView,
} from "./taskRecordedApprovalDecision";

export function TaskRecordedApprovalDecisionPanel() {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [selectedProject, setSelectedProject] = useState<ProjectRecord | null>(null);
  const [tasks, setTasks] = useState<TaskRecord[]>([]);
  const [selectedTask, setSelectedTask] = useState<TaskRecord | null>(null);
  const [status, setStatus] = useState<TaskRecordedApprovalDecisionView | null>(null);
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
    setStatus(null);
    setLoaded(false);
    try {
      setTasks(await fetchTasks(project.id));
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Tasks could not be loaded.");
    }
  }

  async function loadDecision(projectId: string, task: TaskRecord): Promise<void> {
    setError(null);
    const latestTasks = await fetchTasks(projectId);
    setTasks(latestTasks);
    const current = latestTasks.find((item) => item.id === task.id) ?? task;
    setSelectedTask(current);
    const workflow = await fetchTaskWorkflow(projectId, current.id);
    setStatus(toTaskRecordedApprovalDecisionView(current, workflow));
    setLoaded(true);
  }

  async function handleSelectTask(task: TaskRecord): Promise<void> {
    if (!selectedProject) {
      return;
    }
    setSelectedTask(task);
    try {
      await loadDecision(selectedProject.id, task);
    } catch (loadError: unknown) {
      setStatus(null);
      setLoaded(false);
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Task recorded approval decision could not be loaded.",
      );
    }
  }

  async function handleRefresh(): Promise<void> {
    if (!selectedProject || !selectedTask) {
      await loadProjects();
      return;
    }
    try {
      await loadDecision(selectedProject.id, selectedTask);
    } catch (loadError: unknown) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Task recorded approval decision could not be loaded.",
      );
    }
  }

  return (
    <div className="mt-8 grid gap-6">
      <section aria-labelledby="task-recorded-approval-decision-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="task-recorded-approval-decision-heading" className="text-base font-semibold">
            Task recorded approval decision
          </h3>
          <button
            type="button"
            onClick={() => void handleRefresh()}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
          >
            Refresh task recorded approval decision
          </button>
        </div>
        <p className="mt-2 text-sm text-stone-600">
          Recorded approval decision shows whether a selected task has a recorded approval decision.
        </p>
        {loading ? <p className="mt-3 text-sm text-stone-600">Loading projects…</p> : null}
        {error ? (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section aria-labelledby="task-recorded-approval-decision-projects-heading">
          <h3 id="task-recorded-approval-decision-projects-heading" className="text-base font-semibold">
            Task recorded approval decision projects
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

        <section aria-labelledby="task-recorded-approval-decision-tasks-heading">
          <h3 id="task-recorded-approval-decision-tasks-heading" className="text-base font-semibold">
            Task recorded approval decision tasks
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
        aria-labelledby="task-recorded-approval-decision-detail-heading"
        className="rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <h3 id="task-recorded-approval-decision-detail-heading" className="text-base font-semibold">
          Task recorded approval decision details
        </h3>
        {!selectedTask ? (
          <p className="mt-3 text-sm text-stone-600">
            Select a task to view whether it has a recorded approval decision.
          </p>
        ) : null}
        {selectedTask && loaded && !status && !error ? (
          <p className="mt-3 text-sm text-stone-600">
            No recorded approval decision status yet for {selectedTask.title}.
          </p>
        ) : null}
        {status ? (
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Recorded approval decision</dt>
              <dd className="text-sm font-medium">{formatTaskRecordedApprovalDecision(status.recorded)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Decision</dt>
              <dd className="text-sm font-medium">
                {formatTaskRecordedApprovalDecisionStateLabel(status.recorded)}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Approval</dt>
              <dd className="text-sm font-medium">
                {formatTaskRecordedApprovalDecisionStatus(status.approvalStatus)}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Status</dt>
              <dd className="text-sm font-medium">
                {formatTaskRecordedApprovalDecisionTaskStatus(status.status)}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">State</dt>
              <dd className="text-sm font-medium">
                {formatTaskRecordedApprovalDecisionWorkflowState(status.state)}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs uppercase tracking-wide text-stone-500">Title</dt>
              <dd className="break-all text-sm font-medium">{status.title}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Project</dt>
              <dd className="break-all text-sm font-medium">{status.projectId}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Task</dt>
              <dd className="break-all text-sm font-medium">{status.taskId}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Workflow</dt>
              <dd className="break-all text-sm font-medium">{status.workflowId ?? "None"}</dd>
            </div>
          </dl>
        ) : null}
      </section>
    </div>
  );
}
