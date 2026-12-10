import { useCallback, useEffect, useState } from "react";
import { fetchProjects, type ProjectRecord } from "./projects";
import { fetchTasks, type TaskRecord } from "./tasks";
import { fetchTaskWorkflow } from "./workflows";
import {
  fetchWorkflowRecoveryList,
  fetchWorkflowRecoveryPlan,
  formatWorkflowRecoveryAction,
  formatWorkflowRecoveryFlag,
  formatWorkflowRecoveryReason,
  recoverWorkflow,
  type WorkflowRecoveryPlan,
  type WorkflowRecoveryRecord,
  type WorkflowRecoveryResult,
} from "./workflowRecovery";

export function WorkflowRecoveryPanel() {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [selectedProject, setSelectedProject] = useState<ProjectRecord | null>(null);
  const [tasks, setTasks] = useState<TaskRecord[]>([]);
  const [selectedTask, setSelectedTask] = useState<TaskRecord | null>(null);
  const [workflows, setWorkflows] = useState<WorkflowRecoveryRecord[]>([]);
  const [plan, setPlan] = useState<WorkflowRecoveryPlan | null>(null);
  const [result, setResult] = useState<WorkflowRecoveryResult | null>(null);
  const [selectedWorkflowId, setSelectedWorkflowId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setProjects(await fetchProjects());
      setWorkflows(await fetchWorkflowRecoveryList());
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Workflow recovery status could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function projectName(projectId: string): string {
    return projects.find((project) => project.id === projectId)?.name ?? projectId;
  }

  async function handleSelectProject(project: ProjectRecord): Promise<void> {
    setError(null);
    setSelectedProject(project);
    setSelectedTask(null);
    setPlan(null);
    setResult(null);
    setSelectedWorkflowId(null);
    try {
      setTasks(await fetchTasks(project.id));
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Tasks could not be loaded.");
    }
  }

  async function showPlan(workflowId: string): Promise<void> {
    setSelectedWorkflowId(workflowId);
    setPlan(await fetchWorkflowRecoveryPlan(workflowId));
  }

  async function handleSelectTask(task: TaskRecord): Promise<void> {
    if (!selectedProject) {
      return;
    }
    setError(null);
    setSelectedTask(task);
    setResult(null);
    try {
      const workflow = await fetchTaskWorkflow(selectedProject.id, task.id);
      if (!workflow) {
        setPlan(null);
        setSelectedWorkflowId(null);
        setError("Create a workflow before viewing recovery status.");
        return;
      }
      await showPlan(workflow.id);
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Workflow recovery status could not be loaded.");
    }
  }

  async function handleSelectWorkflow(workflow: WorkflowRecoveryRecord): Promise<void> {
    setError(null);
    setResult(null);
    try {
      await showPlan(workflow.id);
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Workflow recovery status could not be loaded.");
    }
  }

  async function handleRecover(): Promise<void> {
    if (!selectedWorkflowId) {
      return;
    }
    setWorking(true);
    setError(null);
    try {
      const recovered = await recoverWorkflow(selectedWorkflowId);
      setResult(recovered);
      setPlan(await fetchWorkflowRecoveryPlan(selectedWorkflowId));
      setWorkflows(await fetchWorkflowRecoveryList());
    } catch (recoverError: unknown) {
      setError(recoverError instanceof Error ? recoverError.message : "Workflow could not be recovered.");
      try {
        setWorkflows(await fetchWorkflowRecoveryList());
        if (selectedWorkflowId) {
          setPlan(await fetchWorkflowRecoveryPlan(selectedWorkflowId));
        }
      } catch {
        setWorkflows([]);
      }
    } finally {
      setWorking(false);
    }
  }

  return (
    <div className="mt-8 grid gap-6">
      <section aria-labelledby="workflow-recovery-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="workflow-recovery-heading" className="text-base font-semibold">
            Workflow recovery status
          </h3>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void load()}
              className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
            >
              Refresh workflow recovery
            </button>
            <button
              type="button"
              onClick={() => void handleRecover()}
              disabled={!selectedWorkflowId || working}
              className="rounded-md bg-stone-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-50"
            >
              {working ? "Recovering workflow…" : "Recover selected workflow"}
            </button>
          </div>
        </div>
        <p className="mt-2 text-sm text-stone-600">
          Workflows that timed out or stopped for human intervention need recovery. An unfinished workflow can also be resumed from its stored state.
        </p>
        {loading ? <p className="mt-3 text-sm text-stone-600">Loading workflow recovery status…</p> : null}
        {error ? (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}
        {!loading && workflows.length === 0 ? (
          <p className="mt-3 text-sm text-stone-600">No workflows need recovery.</p>
        ) : null}
        {workflows.length > 0 ? (
          <ul className="mt-3 grid gap-2">
            {workflows.map((workflow) => (
              <li key={workflow.id}>
                <button
                  type="button"
                  onClick={() => void handleSelectWorkflow(workflow)}
                  className="w-full rounded-md border border-stone-300 bg-stone-50 px-3 py-2 text-left"
                >
                  <span className="block text-sm font-medium">{projectName(workflow.projectId)}</span>
                  <span className="block text-xs text-stone-500">
                    {workflow.state} · {workflow.timedOut ? "Timed out" : "Human intervention"} · {workflow.id}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section aria-labelledby="workflow-recovery-projects-heading">
          <h3 id="workflow-recovery-projects-heading" className="text-base font-semibold">
            Recovery projects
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

        <section aria-labelledby="workflow-recovery-tasks-heading">
          <h3 id="workflow-recovery-tasks-heading" className="text-base font-semibold">
            Recovery tasks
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
          {selectedTask ? <p className="mt-3 text-sm text-stone-600">Selected task: {selectedTask.title}</p> : null}
        </section>
      </div>

      <section
        aria-labelledby="workflow-recovery-detail-heading"
        className="rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <h3 id="workflow-recovery-detail-heading" className="text-base font-semibold">
          Recovery details
        </h3>
        {!plan ? (
          <p className="mt-3 text-sm text-stone-600">Select a workflow to view its recovery status.</p>
        ) : (
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Workflow</dt>
              <dd className="break-all text-sm font-medium">{plan.workflowId}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">State</dt>
              <dd className="text-sm font-medium">{plan.state}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Recoverable</dt>
              <dd className="text-sm font-medium">{formatWorkflowRecoveryFlag(plan.recoverable)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Action</dt>
              <dd className="text-sm font-medium">{formatWorkflowRecoveryAction(plan.action)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Reason</dt>
              <dd className="text-sm font-medium">{formatWorkflowRecoveryReason(plan.reason)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Retry count</dt>
              <dd className="text-sm font-medium">{plan.retryCount}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Human intervention</dt>
              <dd className="text-sm font-medium">{formatWorkflowRecoveryFlag(plan.humanInterventionRequired)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Timed out</dt>
              <dd className="text-sm font-medium">{formatWorkflowRecoveryFlag(plan.timedOut)}</dd>
            </div>
          </dl>
        )}
        {result ? (
          <dl className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Recovered</dt>
              <dd className="text-sm font-medium">{formatWorkflowRecoveryFlag(result.recovered)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Recovery action</dt>
              <dd className="text-sm font-medium">{formatWorkflowRecoveryAction(result.action)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Recovery reason</dt>
              <dd className="text-sm font-medium">{formatWorkflowRecoveryReason(result.reason)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Restored state</dt>
              <dd className="text-sm font-medium">{result.state}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Restored retry count</dt>
              <dd className="text-sm font-medium">{result.retryCount}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Restored human intervention</dt>
              <dd className="text-sm font-medium">{formatWorkflowRecoveryFlag(result.humanInterventionRequired)}</dd>
            </div>
          </dl>
        ) : null}
      </section>
    </div>
  );
}
