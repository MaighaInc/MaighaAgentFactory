import { useCallback, useEffect, useState } from "react";
import { fetchProjects, type ProjectRecord } from "./projects";
import { fetchTasks, type TaskRecord } from "./tasks";
import {
  createAndExecuteTaskWorkflow,
  executeTaskWorkflow,
  workflowExecutionEnabled,
  workflowExecutionMessage,
  type WorkflowExecutionResult,
} from "./workflowExecution";
import {
  LIVE_WORKFLOW_POLL_MS,
  fetchLiveWorkflowStatus,
  formatLiveExecutionState,
  liveWorkflowSummary,
  workflowIsRunning,
  type LiveWorkflowStatus,
} from "./liveWorkflowStatus";
import {
  createTaskWorkflow,
  fetchTaskWorkflow,
  workflowProgress,
  workflowStates,
  type WorkflowRecord,
} from "./workflows";

export function WorkflowsPanel() {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [selectedProject, setSelectedProject] = useState<ProjectRecord | null>(null);
  const [tasks, setTasks] = useState<TaskRecord[]>([]);
  const [selectedTask, setSelectedTask] = useState<TaskRecord | null>(null);
  const [workflow, setWorkflow] = useState<WorkflowRecord | null>(null);
  const [execution, setExecution] = useState<WorkflowExecutionResult | null>(null);
  const [liveStatus, setLiveStatus] = useState<LiveWorkflowStatus | null>(null);
  const [liveCheckedAt, setLiveCheckedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);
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

  const refreshLiveStatus = useCallback(async () => {
    if (!selectedProject || !selectedTask) {
      return;
    }
    try {
      const [nextWorkflow, nextLiveStatus] = await Promise.all([
        fetchTaskWorkflow(selectedProject.id, selectedTask.id),
        fetchLiveWorkflowStatus(),
      ]);
      setWorkflow(nextWorkflow);
      setLiveStatus(nextLiveStatus);
      setLiveCheckedAt(new Date().toISOString());
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Live workflow status could not be loaded.");
    }
  }, [selectedProject, selectedTask]);

  useEffect(() => {
    if (!selectedProject || !selectedTask) {
      return;
    }
    void refreshLiveStatus();
    const timer = window.setInterval(() => {
      void refreshLiveStatus();
    }, LIVE_WORKFLOW_POLL_MS);
    return () => window.clearInterval(timer);
  }, [refreshLiveStatus, selectedProject, selectedTask]);

  async function handleSelectProject(project: ProjectRecord): Promise<void> {
    setError(null);
    setSelectedProject(project);
    setSelectedTask(null);
    setWorkflow(null);
    setExecution(null);
    setLiveStatus(null);
    setLiveCheckedAt(null);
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
    setExecution(null);
    try {
      setWorkflow(await fetchTaskWorkflow(selectedProject.id, task.id));
    } catch (loadError: unknown) {
      setWorkflow(null);
      setError(loadError instanceof Error ? loadError.message : "Workflow progress could not be loaded.");
    }
  }

  async function handleCreateWorkflow(): Promise<void> {
    if (!selectedProject || !selectedTask) {
      return;
    }
    setError(null);
    setActing(true);
    try {
      setWorkflow(await createTaskWorkflow(selectedProject.id, selectedTask.id));
      setExecution(null);
    } catch (createError: unknown) {
      setError(createError instanceof Error ? createError.message : "Workflow could not be created.");
    } finally {
      setActing(false);
    }
  }

  async function applyExecution(result: WorkflowExecutionResult): Promise<void> {
    setExecution(result);
    setWorkflow(result.workflow);
    if (result.status === "failed") {
      setError(result.error ?? "Workflow execution failed.");
    }
  }

  async function handleCreateAndExecute(): Promise<void> {
    if (!selectedProject || !selectedTask) {
      return;
    }
    setError(null);
    setActing(true);
    try {
      await applyExecution(await createAndExecuteTaskWorkflow(selectedProject.id, selectedTask.id));
    } catch (executeError: unknown) {
      setError(executeError instanceof Error ? executeError.message : "Workflow could not be executed.");
      try {
        setWorkflow(await fetchTaskWorkflow(selectedProject.id, selectedTask.id));
      } catch {
        setWorkflow(null);
      }
    } finally {
      setActing(false);
    }
  }

  async function handleExecute(): Promise<void> {
    if (!selectedProject || !selectedTask || !workflow) {
      return;
    }
    setError(null);
    setActing(true);
    try {
      await applyExecution(await executeTaskWorkflow(workflow.id));
    } catch (executeError: unknown) {
      setError(executeError instanceof Error ? executeError.message : "Workflow could not be executed.");
      try {
        setWorkflow(await fetchTaskWorkflow(selectedProject.id, selectedTask.id));
      } catch {
        setWorkflow(null);
      }
    } finally {
      setActing(false);
    }
  }

  const progress = workflow ? workflowProgress(workflow.state) : null;

  return (
    <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <section aria-labelledby="workflow-projects-heading">
        <div className="flex items-center justify-between gap-3">
          <h3 id="workflow-projects-heading" className="text-base font-semibold">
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

      <section aria-labelledby="workflow-tasks-heading">
        <h3 id="workflow-tasks-heading" className="text-base font-semibold">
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

      <section
        aria-labelledby="workflow-progress-heading"
        className="lg:col-span-2 rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <h3 id="workflow-progress-heading" className="text-base font-semibold">
          Workflow progress
        </h3>
        {!selectedTask ? (
          <p className="mt-3 text-sm text-stone-600">Select a task to view workflow progress.</p>
        ) : null}
        {selectedTask && !workflow ? (
          <div className="mt-3 grid gap-3">
            <p className="text-sm text-stone-600">No workflow yet for {selectedTask.title}.</p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={acting}
                onClick={() => void handleCreateWorkflow()}
                className="w-fit rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium disabled:opacity-60"
              >
                Create workflow
              </button>
              <button
                type="button"
                disabled={acting}
                onClick={() => void handleCreateAndExecute()}
                className="w-fit rounded-md bg-stone-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-60"
              >
                Create and execute workflow
              </button>
            </div>
            {acting ? <p className="text-sm text-stone-600">Executing workflow…</p> : null}
          </div>
        ) : null}
        {workflow && progress ? (
          <div className="mt-3 grid gap-4">
            {workflowExecutionEnabled(workflow) ? (
              <button
                type="button"
                disabled={acting}
                onClick={() => void handleExecute()}
                className="w-fit rounded-md bg-stone-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-60"
              >
                Execute workflow
              </button>
            ) : (
              <p className="text-sm text-stone-600">{workflowExecutionMessage(workflow)}</p>
            )}
            {acting ? <p className="text-sm text-stone-600">Executing workflow…</p> : null}
            {execution ? (
              <div className="grid gap-2">
                <p className="text-sm font-medium">Execution status: {execution.status}</p>
                {execution.error ? <p className="text-sm text-red-700">{execution.error}</p> : null}
                {execution.status === "waiting_for_approval" ? (
                  <p className="text-sm text-stone-600">Workflow execution stopped at human approval.</p>
                ) : null}
                {execution.status === "completed" ? (
                  <p className="text-sm text-stone-600">Workflow execution completed.</p>
                ) : null}
                <ol className="grid gap-2">
                  {execution.steps.map((step, index) => (
                    <li
                      key={`${step.state}-${step.action}-${index}`}
                      className="flex items-center justify-between gap-3 rounded-md border border-stone-300 bg-white px-3 py-2 text-sm"
                    >
                      <span className="font-medium">
                        {step.state} · {step.action}
                      </span>
                      <span className="text-xs uppercase tracking-wide text-stone-500">{step.status}</span>
                    </li>
                  ))}
                </ol>
              </div>
            ) : null}
            <div className="grid gap-3">
              <div className="flex items-center justify-between gap-3">
                <h4 className="text-sm font-semibold">Live workflow status</h4>
                <button
                  type="button"
                  onClick={() => void refreshLiveStatus()}
                  className="w-fit rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
                >
                  Refresh live status
                </button>
              </div>
              <p className="text-sm text-stone-600">The selected workflow updates automatically.</p>
              <dl className="grid gap-3 sm:grid-cols-2">
                <div>
                  <dt className="text-xs uppercase tracking-wide text-stone-500">Live status</dt>
                  <dd className="text-sm font-medium">
                    {formatLiveExecutionState(
                      workflowIsRunning(workflow.id, liveStatus?.concurrency.workflowIds ?? []),
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wide text-stone-500">Last updated</dt>
                  <dd className="text-sm font-medium">{workflow.updatedAt}</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wide text-stone-500">Last checked</dt>
                  <dd className="text-sm font-medium">{liveCheckedAt ?? "Not checked"}</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wide text-stone-500">Running workflows</dt>
                  <dd className="text-sm font-medium">{liveStatus?.concurrency.running ?? 0}</dd>
                </div>
              </dl>
              {liveStatus ? <p className="text-sm text-stone-600">{liveWorkflowSummary(liveStatus)}</p> : null}
              {liveStatus && liveStatus.runningWorkflows.length > 0 ? (
                <ul className="grid gap-2">
                  {liveStatus.runningWorkflows.map((runningWorkflow) => (
                    <li key={runningWorkflow.id} className="rounded-md border border-stone-300 bg-white px-3 py-2">
                      <p className="break-all text-sm font-medium">{runningWorkflow.id}</p>
                      <p className="text-xs text-stone-500">State: {runningWorkflow.state}</p>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
            <dl className="grid gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-xs uppercase tracking-wide text-stone-500">Current state</dt>
                <dd className="text-sm font-medium">{workflow.state}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-stone-500">Progress</dt>
                <dd className="text-sm font-medium">{progress.percent}%</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-stone-500">Approval</dt>
                <dd className="text-sm font-medium">{workflow.approvalStatus}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-stone-500">Retries</dt>
                <dd className="text-sm font-medium">{workflow.retryCount}</dd>
              </div>
            </dl>
            <div
              className="h-2 overflow-hidden rounded-full bg-stone-200"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress.percent}
              aria-label="Workflow progress"
            >
              <div className="h-full bg-stone-900" style={{ width: `${progress.percent}%` }} />
            </div>
            <ol className="grid gap-2">
              {workflowStates.map((state, index) => {
                const status =
                  index < progress.currentIndex ? "done" : index === progress.currentIndex ? "current" : "upcoming";
                return (
                  <li
                    key={state}
                    className="flex items-center justify-between rounded-md border border-stone-300 bg-white px-3 py-2 text-sm"
                  >
                    <span className="font-medium">{state}</span>
                    <span className="text-xs uppercase tracking-wide text-stone-500">{status}</span>
                  </li>
                );
              })}
            </ol>
          </div>
        ) : null}
      </section>
    </div>
  );
}
