import { useCallback, useEffect, useState } from "react";
import {
  approvalControlsEnabled,
  continueApprovedDeployment,
  decideWorkflowApproval,
  deploymentContinueEnabled,
  fetchTaskApproval,
  type TaskApproval,
} from "./approvals";
import { fetchProjects, type ProjectRecord } from "./projects";
import { fetchTasks, type TaskRecord } from "./tasks";

export function DeploymentsPanel({
  canApprove = true,
  canOperate = true,
}: {
  canApprove?: boolean;
  canOperate?: boolean;
} = {}) {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [selectedProject, setSelectedProject] = useState<ProjectRecord | null>(null);
  const [tasks, setTasks] = useState<TaskRecord[]>([]);
  const [selectedTask, setSelectedTask] = useState<TaskRecord | null>(null);
  const [approval, setApproval] = useState<TaskApproval | null>(null);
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

  async function handleSelectProject(project: ProjectRecord): Promise<void> {
    setError(null);
    setSelectedProject(project);
    setSelectedTask(null);
    setApproval(null);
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
    try {
      setApproval(await fetchTaskApproval(selectedProject.id, task.id));
    } catch (loadError: unknown) {
      setApproval(null);
      setError(loadError instanceof Error ? loadError.message : "Deployment approval could not be loaded.");
    }
  }

  async function handleRefresh(): Promise<void> {
    if (selectedTask) {
      await handleSelectTask(selectedTask);
      return;
    }
    await loadProjects();
  }

  async function handleDecision(decision: "approve" | "reject"): Promise<void> {
    if (!selectedTask || !approval) {
      return;
    }
    setActing(true);
    setError(null);
    try {
      await decideWorkflowApproval(approval.workflow.id, decision);
      await handleSelectTask(selectedTask);
    } catch (decisionError: unknown) {
      setError(decisionError instanceof Error ? decisionError.message : "Approval decision could not be recorded.");
    } finally {
      setActing(false);
    }
  }

  async function handleContinue(): Promise<void> {
    if (!selectedTask || !approval) {
      return;
    }
    setActing(true);
    setError(null);
    try {
      await continueApprovedDeployment(approval.workflow.id);
      await handleSelectTask(selectedTask);
    } catch (continueError: unknown) {
      setError(continueError instanceof Error ? continueError.message : "Deployment could not continue.");
    } finally {
      setActing(false);
    }
  }

  const canDecide = approval ? approvalControlsEnabled(approval.approval) : false;
  const canContinue = approval ? deploymentContinueEnabled(approval.approval) : false;

  return (
    <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <section aria-labelledby="deployment-projects-heading">
        <div className="flex items-center justify-between gap-3">
          <h3 id="deployment-projects-heading" className="text-base font-semibold">
            Projects
          </h3>
          <button
            type="button"
            onClick={() => void handleRefresh()}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
          >
            Refresh approvals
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

      <section aria-labelledby="deployment-tasks-heading">
        <h3 id="deployment-tasks-heading" className="text-base font-semibold">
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
        aria-labelledby="deployment-approval-heading"
        className="lg:col-span-2 rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <h3 id="deployment-approval-heading" className="text-base font-semibold">
          Deployment approval
        </h3>
        {!selectedTask ? (
          <p className="mt-3 text-sm text-stone-600">Select a task to view deployment approval.</p>
        ) : null}
        {selectedTask && !approval && !error ? (
          <p className="mt-3 text-sm text-stone-600">No workflow yet for {selectedTask.title}.</p>
        ) : null}
        {approval ? (
          <div className="mt-3 grid gap-4">
            <dl className="grid gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-xs uppercase tracking-wide text-stone-500">Current state</dt>
                <dd className="text-sm font-medium">{approval.approval.state}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-stone-500">Approval</dt>
                <dd className="text-sm font-medium">{approval.approval.approvalStatus}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-stone-500">Approval required</dt>
                <dd className="text-sm font-medium">{approval.approval.approvalRequired ? "yes" : "no"}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-stone-500">Workflow</dt>
                <dd className="break-all text-sm font-medium">{approval.workflow.id}</dd>
              </div>
            </dl>
            {canDecide && canApprove ? (
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  disabled={acting}
                  onClick={() => void handleDecision("approve")}
                  className="rounded-md bg-stone-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-60"
                >
                  Approve deployment
                </button>
                <button
                  type="button"
                  disabled={acting}
                  onClick={() => void handleDecision("reject")}
                  className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium disabled:opacity-60"
                >
                  Reject deployment
                </button>
              </div>
            ) : null}
            {canContinue && canOperate ? (
              <button
                type="button"
                disabled={acting}
                onClick={() => void handleContinue()}
                className="w-fit rounded-md bg-stone-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-60"
              >
                Continue deployment
              </button>
            ) : null}
            {!canDecide && !canContinue ? (
              <p className="text-sm text-stone-600">
                Deployment approval is available when the workflow is waiting at HUMAN_APPROVAL.
              </p>
            ) : null}
            {!canApprove ? (
              <p className="text-sm text-stone-600">Your role cannot approve or reject workflows.</p>
            ) : null}
            {!canOperate ? (
              <p className="text-sm text-stone-600">Your role cannot continue workflow execution.</p>
            ) : null}
            {approval.approval.approvalStatus === "rejected" ? (
              <p className="text-sm text-stone-600">Deployment remains blocked until the workflow is approved.</p>
            ) : null}
            {approval.approval.approvalStatus === "approved" && approval.approval.state === "HUMAN_APPROVAL" ? (
              <p className="text-sm text-stone-600">Deployment is approved and can continue.</p>
            ) : null}
            {approval.approval.state === "COMPLETED" ? (
              <p className="text-sm text-stone-600">Deployment finished and the workflow is completed.</p>
            ) : null}
          </div>
        ) : null}
      </section>
    </div>
  );
}
