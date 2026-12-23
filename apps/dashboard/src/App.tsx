import { useEffect, useState } from "react";
import { fetchDashboardSession, logoutDashboard, sessionPermissions, type DashboardSession } from "./auth";
import { AuthBar, SignInGate } from "./AuthPanel";
import { AgentResourcesPanel } from "./AgentResourcesPanel";
import { AgentsPanel } from "./AgentsPanel";
import { ArtifactsPanel } from "./ArtifactsPanel";
import { CurrentTasksPanel } from "./CurrentTasksPanel";
import { DeploymentHistoryPanel } from "./DeploymentHistoryPanel";
import { DeploymentsPanel } from "./DeploymentsPanel";
import { StagingDeploymentPanel } from "./StagingDeploymentPanel";
import { StagingVerificationPanel } from "./StagingVerificationPanel";
import { ContainerHealthPanel } from "./ContainerHealthPanel";
import { ComposeStartPanel } from "./ComposeStartPanel";
import { ContainerLogsPanel } from "./ContainerLogsPanel";
import { DockerImagesPanel } from "./DockerImagesPanel";
import { GithubPublicationPanel } from "./GithubPublicationPanel";
import { GithubRepositoryPanel } from "./GithubRepositoryPanel";
import { ManualRequestsPanel } from "./ManualRequestsPanel";
import { HealthPanel } from "./HealthPanel";
import { LiveWorkflowStatusPanel } from "./LiveWorkflowStatusPanel";
import { LogsPanel } from "./LogsPanel";
import { ProjectsPanel } from "./ProjectsPanel";
import { RegistryPushPanel } from "./RegistryPushPanel";
import { SettingsPanel } from "./SettingsPanel";
import { TestResultsPanel } from "./TestResultsPanel";
import { UsagePanel } from "./UsagePanel";
import { WorkflowAdvancePanel } from "./WorkflowAdvancePanel";
import { WorkflowApprovalPanel } from "./WorkflowApprovalPanel";
import { WorkflowConcurrencyPanel } from "./WorkflowConcurrencyPanel";
import { WorkflowDependenciesPanel } from "./WorkflowDependenciesPanel";
import { WorkflowExecutionsPanel } from "./WorkflowExecutionsPanel";
import { WorkflowHistoryPanel } from "./WorkflowHistoryPanel";
import { WorkflowTimeoutPanel } from "./WorkflowTimeoutPanel";
import { WorkflowQueuePanel } from "./WorkflowQueuePanel";
import { WorkflowRecordPanel } from "./WorkflowRecordPanel";
import { WorkflowRetryPanel } from "./WorkflowRetryPanel";
import { WorkflowInterventionPanel } from "./WorkflowInterventionPanel";
import { WorkflowRetryCountPanel } from "./WorkflowRetryCountPanel";
import { WorkflowTimedOutPanel } from "./WorkflowTimedOutPanel";
import { WorkflowCompletedPanel } from "./WorkflowCompletedPanel";
import { WorkflowWaitingApprovalPanel } from "./WorkflowWaitingApprovalPanel";
import { WorkflowApprovedPanel } from "./WorkflowApprovedPanel";
import { WorkflowRejectedPanel } from "./WorkflowRejectedPanel";
import { WorkflowApprovalRequiredPanel } from "./WorkflowApprovalRequiredPanel";
import { WorkflowNoApprovalDecisionPanel } from "./WorkflowNoApprovalDecisionPanel";
import { WorkflowRecordedApprovalDecisionPanel } from "./WorkflowRecordedApprovalDecisionPanel";
import { WorkflowCanAdvancePanel } from "./WorkflowCanAdvancePanel";
import { WorkflowBlockedAdvancePanel } from "./WorkflowBlockedAdvancePanel";
import { WorkflowCurrentStatePanel } from "./WorkflowCurrentStatePanel";
import { WorkflowCreatedPanel } from "./WorkflowCreatedPanel";
import { WorkflowUpdatedPanel } from "./WorkflowUpdatedPanel";
import { WorkflowIdentifiersPanel } from "./WorkflowIdentifiersPanel";
import { WorkflowIdPanel } from "./WorkflowIdPanel";
import { WorkflowProjectIdPanel } from "./WorkflowProjectIdPanel";
import { WorkflowTaskIdPanel } from "./WorkflowTaskIdPanel";
import { TaskTitlePanel } from "./TaskTitlePanel";
import { TaskDescriptionPanel } from "./TaskDescriptionPanel";
import { TaskStatusPanel } from "./TaskStatusPanel";
import { TaskCreatedPanel } from "./TaskCreatedPanel";
import { TaskUpdatedPanel } from "./TaskUpdatedPanel";
import { TaskHasWorkflowPanel } from "./TaskHasWorkflowPanel";
import { TaskWorkflowStatePanel } from "./TaskWorkflowStatePanel";
import { TaskApprovalPanel } from "./TaskApprovalPanel";
import { TaskWaitingApprovalPanel } from "./TaskWaitingApprovalPanel";
import { TaskApprovedPanel } from "./TaskApprovedPanel";
import { TaskRejectedPanel } from "./TaskRejectedPanel";
import { TaskApprovalRequiredPanel } from "./TaskApprovalRequiredPanel";
import { TaskNoApprovalDecisionPanel } from "./TaskNoApprovalDecisionPanel";
import { TaskRecordedApprovalDecisionPanel } from "./TaskRecordedApprovalDecisionPanel";
import { TaskCanAdvancePanel } from "./TaskCanAdvancePanel";
import { TaskBlockedAdvancePanel } from "./TaskBlockedAdvancePanel";
import { TaskTimedOutPanel } from "./TaskTimedOutPanel";
import { TaskCompletedPanel } from "./TaskCompletedPanel";
import { TaskInterventionPanel } from "./TaskInterventionPanel";
import { TaskRetryCountPanel } from "./TaskRetryCountPanel";
import { TaskStageStartPanel } from "./TaskStageStartPanel";
import { TaskRetryStatusPanel } from "./TaskRetryStatusPanel";
import { TaskTimeoutStatusPanel } from "./TaskTimeoutStatusPanel";
import { TaskDependencyStatusPanel } from "./TaskDependencyStatusPanel";
import { TaskAdvancePanel } from "./TaskAdvancePanel";
import { TaskRetryPanel } from "./TaskRetryPanel";
import { TaskRecoveryPanel } from "./TaskRecoveryPanel";
import { TaskApprovePanel } from "./TaskApprovePanel";
import { TaskRejectPanel } from "./TaskRejectPanel";
import { TaskExecutePanel } from "./TaskExecutePanel";
import { TaskQueuePanel } from "./TaskQueuePanel";
import { TaskCreatePanel } from "./TaskCreatePanel";
import { TaskCreateExecutePanel } from "./TaskCreateExecutePanel";
import { TaskQueueProcessPanel } from "./TaskQueueProcessPanel";
import { TaskQueueProcessAllPanel } from "./TaskQueueProcessAllPanel";
import { TaskQueuePresencePanel } from "./TaskQueuePresencePanel";
import { TaskQueueRunningPanel } from "./TaskQueueRunningPanel";
import { TaskQueueCompletedPanel } from "./TaskQueueCompletedPanel";
import { TaskQueueFailedPanel } from "./TaskQueueFailedPanel";
import { TaskQueueLatestPanel } from "./TaskQueueLatestPanel";
import { TaskQueueOldestPanel } from "./TaskQueueOldestPanel";
import { TaskQueueCountPanel } from "./TaskQueueCountPanel";
import { TaskQueueEmptyPanel } from "./TaskQueueEmptyPanel";
import { TaskQueueNextPanel } from "./TaskQueueNextPanel";
import { TaskQueueRunningItemPanel } from "./TaskQueueRunningItemPanel";
import { TaskQueueFailedErrorPanel } from "./TaskQueueFailedErrorPanel";
import { TaskQueueCompletedResultPanel } from "./TaskQueueCompletedResultPanel";
import { TaskQueueOrderPanel } from "./TaskQueueOrderPanel";
import { TaskQueueQueuedItemsPanel } from "./TaskQueueQueuedItemsPanel";
import { TaskQueueCompletedItemsPanel } from "./TaskQueueCompletedItemsPanel";
import { TaskQueueFailedItemsPanel } from "./TaskQueueFailedItemsPanel";
import { TaskQueueRunningItemsPanel } from "./TaskQueueRunningItemsPanel";
import { TaskQueueItemByIdPanel } from "./TaskQueueItemByIdPanel";
import { TaskQueueProjectItemsPanel } from "./TaskQueueProjectItemsPanel";
import { TaskQueueTaskItemsPanel } from "./TaskQueueTaskItemsPanel";
import { TaskQueueWorkflowItemsPanel } from "./TaskQueueWorkflowItemsPanel";
import { TaskQueueWorkflowLatestPanel } from "./TaskQueueWorkflowLatestPanel";
import { TaskQueueWorkflowOldestPanel } from "./TaskQueueWorkflowOldestPanel";
import { TaskQueueWorkflowCountPanel } from "./TaskQueueWorkflowCountPanel";
import { TaskQueueWorkflowEmptyPanel } from "./TaskQueueWorkflowEmptyPanel";
import { TaskQueueWorkflowNextPanel } from "./TaskQueueWorkflowNextPanel";
import { TaskQueueWorkflowRunningPanel } from "./TaskQueueWorkflowRunningPanel";
import { TaskQueueWorkflowFailedErrorPanel } from "./TaskQueueWorkflowFailedErrorPanel";
import { TaskQueueWorkflowCompletedResultPanel } from "./TaskQueueWorkflowCompletedResultPanel";
import { TaskQueueWorkflowQueuedItemsPanel } from "./TaskQueueWorkflowQueuedItemsPanel";
import { TaskQueueWorkflowCompletedItemsPanel } from "./TaskQueueWorkflowCompletedItemsPanel";
import { WorkflowStagePanel } from "./WorkflowStagePanel";
import { WorkflowRecoveryPanel } from "./WorkflowRecoveryPanel";
import { WorkflowsPanel } from "./WorkflowsPanel";
import { WorkspacesPanel } from "./WorkspacesPanel";

type ViewId =
  | "dashboard"
  | "projects"
  | "agents"
  | "workflows"
  | "logs"
  | "artifacts"
  | "tests"
  | "docker"
  | "deployments"
  | "github"
  | "settings"
  | "usage"
  | "manual";

const navigation: Array<{ id: ViewId; label: string }> = [
  { id: "dashboard", label: "Dashboard" },
  { id: "projects", label: "Projects" },
  { id: "agents", label: "Agents" },
  { id: "workflows", label: "Workflows" },
  { id: "logs", label: "Logs" },
  { id: "artifacts", label: "Artifacts" },
  { id: "tests", label: "Tests" },
  { id: "docker", label: "Docker" },
  { id: "deployments", label: "Deployments" },
  { id: "github", label: "GitHub" },
  { id: "usage", label: "Usage" },
  { id: "settings", label: "Settings" },
  { id: "manual", label: "Manual" },
];

export function App() {
  const [view, setView] = useState<ViewId>("dashboard");
  const [session, setSession] = useState<DashboardSession | null>(null);
  const [sessionError, setSessionError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    void (async () => {
      try {
        const loaded = await fetchDashboardSession(controller.signal);
        if (!controller.signal.aborted) {
          setSession(loaded);
          setSessionError(null);
        }
      } catch (error: unknown) {
        if (!controller.signal.aborted) {
          setSessionError(error instanceof Error ? error.message : "Session could not be loaded.");
        }
      }
    })();
    return () => controller.abort();
  }, []);

  async function handleSignOut(): Promise<void> {
    await logoutDashboard();
    setSession(await fetchDashboardSession());
  }

  if (session === null) {
    return (
      <div className="min-h-screen bg-stone-100 p-6 text-stone-900">
        <p className="text-sm text-stone-600">Checking sign-in…</p>
        {sessionError ? (
          <p role="alert" className="mt-2 text-sm text-red-700">
            {sessionError}
          </p>
        ) : null}
      </div>
    );
  }

  if (session.configured && !session.authenticated) {
    return (
      <div className="min-h-screen bg-stone-100 text-stone-900">
        <header className="border-b border-stone-300 bg-white">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">Maigha</p>
              <h1 className="text-xl font-semibold">AI Agent Factory</h1>
            </div>
            <AuthBar session={session} onSignOut={handleSignOut} />
          </div>
        </header>
        <SignInGate />
      </div>
    );
  }

  const permissions = sessionPermissions(session);
  const can = (permission: (typeof permissions)[number]): boolean => permissions.includes(permission);
  const canUseManual = can("operate") || can("approve") || can("release") || can("admin");

  return (
    <div className="min-h-screen overflow-x-hidden bg-stone-100 text-stone-900">
      <header className="border-b border-stone-300 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
              Maigha
            </p>
            <h1 className="text-xl font-semibold">AI Agent Factory</h1>
          </div>
          <div className="flex flex-col gap-2 sm:items-end">
            <p className="text-sm text-stone-600">Operations dashboard</p>
            <AuthBar session={session} onSignOut={handleSignOut} />
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 sm:flex-row sm:gap-6 sm:px-6">
        <nav aria-label="Primary" className="w-full shrink-0 sm:w-48">
          <ul className="rounded-lg border border-stone-300 bg-white p-2">
            {navigation
              .filter((item) => item.id !== "manual" || canUseManual)
              .map((item) => {
              const current = item.id === view;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-current={current ? "page" : undefined}
                    onClick={() => setView(item.id)}
                    className={
                      current
                        ? "mb-1 block w-full rounded-md bg-stone-900 px-3 py-2 text-left text-sm font-medium text-white"
                        : "mb-1 block w-full rounded-md px-3 py-2 text-left text-sm font-medium text-stone-800"
                    }
                  >
                    {item.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <main id={view} className="min-w-0 flex-1 rounded-lg border border-stone-300 bg-white p-4 sm:p-6">
          {view === "dashboard" ? (
            <>
              <h2 className="text-lg font-semibold">Dashboard</h2>
              <p className="mt-2 text-sm leading-6 text-stone-600">
                Current backend health, live workflow status, and unfinished development tasks.
              </p>
              <HealthPanel />
              <LiveWorkflowStatusPanel />
              <CurrentTasksPanel />
              <UsagePanel compact />
            </>
          ) : null}
          {view === "projects" ? (
            <>
              <h2 className="text-lg font-semibold">Projects</h2>
              <p className="mt-2 text-sm leading-6 text-stone-600">
                Create a software project, review the list, open project details, and review isolated project workspaces.
              </p>
              <ProjectsPanel canOperate={can("operate")} />
              <WorkspacesPanel />
            </>
          ) : null}
          {view === "agents" ? (
            <>
              <h2 className="text-lg font-semibold">Agents</h2>
              <p className="mt-2 text-sm leading-6 text-stone-600">
                Review registered agents, agent resource usage, and the latest run status for a project task.
              </p>
              <AgentsPanel />
              <AgentResourcesPanel />
            </>
          ) : null}
          {view === "workflows" ? (
            <>
              <h2 className="text-lg font-semibold">Workflows</h2>
              <p className="mt-2 text-sm leading-6 text-stone-600">
                Select a project task to view live workflow status, workflow progress, execute the workflow, review queued workflow executions, review concurrent workflow capacity, review workflow recovery status, review workflow execution history, review workflow timeout status, review workflow dependency status, review workflow approval status, review running workflow executions, review one workflow record by id, review workflow retry status, advance a selected workflow, review the stage start time, and review whether a selected workflow requires human intervention, review the retry count for a selected workflow, review whether a selected workflow has timed out, review whether a selected workflow is completed, and review whether a selected workflow is waiting for human approval, and review whether a selected workflow has been approved, and review whether a selected workflow has been rejected, and review whether approval is required for a selected workflow, and review whether a selected workflow has no approval decision, and review whether a selected workflow has a recorded approval decision, and review whether a selected workflow can advance, and review whether a selected workflow is blocked from advancing, and review the current state of a selected workflow, and review when a selected workflow was created, and review when a selected workflow was last updated, and review the project and task identifiers of a selected workflow, and review the workflow identifier of a selected task, and review the project identifier of a selected task, and review the task identifier of a selected task, and review the title of a selected task, and review the description of a selected task, and review the status of a selected task, and review when a selected task was created, and review when a selected task was last updated, and review whether a selected task has a workflow, and review the current workflow state of a selected task, and review the approval status of a selected task, and review whether a selected task is waiting for approval, and review whether a selected task has been approved, and review whether a selected task has been rejected, and review whether approval is required for a selected task, and review whether a selected task has no approval decision, and review whether a selected task has a recorded approval decision, and review whether a selected task can advance, and review whether a selected task is blocked from advancing, and review whether a selected task workflow has timed out, and review whether a selected task workflow is completed, and review whether a selected task workflow requires human intervention, and review the retry count of a selected task workflow, and review the stage start time of a selected task workflow, and review the workflow retry status of a selected task, and review the workflow timeout status of a selected task, and review the workflow dependency status of a selected task, and advance a selected task workflow, and retry a selected task workflow, and recover a selected task workflow, and approve a selected task workflow, and reject a selected task workflow, and execute a selected task workflow, and queue a selected task workflow, and create a selected task workflow, and create and execute a selected task workflow, and process the next queued workflow, and process all queued workflows, and review whether any workflow is queued, and review whether any workflow queue item is running, and review whether any workflow queue item has completed, and review whether any workflow queue item has failed, and review the latest workflow queue item, and review the oldest workflow queue item, and review the workflow queue item count, and review whether the workflow queue is empty, and review the next queued workflow item, and review the running workflow queue item, and review the latest failed workflow queue error, and review the latest completed workflow queue result, and review workflow queue items in submission order, and review queued workflow queue items, and review completed workflow queue items, and review failed workflow queue items, and review running workflow queue items, and review one workflow queue item by id, and review workflow queue items for a selected project, and review workflow queue items for a selected task, and review workflow queue items for a selected workflow, and review the latest workflow queue item for a selected workflow, and review the oldest workflow queue item for a selected workflow, and review the workflow queue item count for a selected workflow, and review whether a selected workflow has no queue items, and review the next queued workflow item for a selected workflow, and review the running workflow queue item for a selected workflow, and review the latest failed workflow queue error for a selected workflow, and review the latest completed workflow queue result for a selected workflow, and review queued workflow queue items for a selected workflow, and review completed workflow queue items for a selected workflow.
              </p>
              <WorkflowsPanel />
              <WorkflowConcurrencyPanel />
              {can("operate") ? <WorkflowQueuePanel /> : null}
              {can("operate") ? <WorkflowRecoveryPanel /> : null}
              <WorkflowHistoryPanel />
              <WorkflowTimeoutPanel />
              <WorkflowDependenciesPanel />
              <WorkflowApprovalPanel />
              {can("operate") ? <WorkflowExecutionsPanel /> : null}
              <WorkflowRecordPanel />
              {can("operate") ? <WorkflowRetryPanel /> : null}
              {can("operate") ? <WorkflowAdvancePanel /> : null}
              <WorkflowStagePanel />
              <WorkflowInterventionPanel />
              <WorkflowRetryCountPanel />
              <WorkflowTimedOutPanel />
              <WorkflowCompletedPanel />
              <WorkflowWaitingApprovalPanel />
              <WorkflowApprovedPanel />
              <WorkflowRejectedPanel />
              <WorkflowApprovalRequiredPanel />
              <WorkflowNoApprovalDecisionPanel />
              <WorkflowRecordedApprovalDecisionPanel />
              <WorkflowCanAdvancePanel />
              <WorkflowBlockedAdvancePanel />
              <WorkflowCurrentStatePanel />
              <WorkflowCreatedPanel />
              <WorkflowUpdatedPanel />
              <WorkflowIdentifiersPanel />
              <WorkflowIdPanel />
              <WorkflowProjectIdPanel />
              <WorkflowTaskIdPanel />
              <TaskTitlePanel />
              <TaskDescriptionPanel />
              <TaskStatusPanel />
              <TaskCreatedPanel />
              <TaskUpdatedPanel />
              <TaskHasWorkflowPanel />
              <TaskWorkflowStatePanel />
              <TaskApprovalPanel />
              <TaskWaitingApprovalPanel />
              <TaskApprovedPanel />
              <TaskRejectedPanel />
              <TaskApprovalRequiredPanel />
              <TaskNoApprovalDecisionPanel />
              <TaskRecordedApprovalDecisionPanel />
              <TaskCanAdvancePanel />
              <TaskBlockedAdvancePanel />
              <TaskTimedOutPanel />
              <TaskCompletedPanel />
              <TaskInterventionPanel />
              <TaskRetryCountPanel />
              <TaskStageStartPanel />
              <TaskRetryStatusPanel />
              <TaskTimeoutStatusPanel />
              <TaskDependencyStatusPanel />
              {can("operate") ? <TaskAdvancePanel /> : null}
              {can("operate") ? <TaskRetryPanel /> : null}
              {can("operate") ? <TaskRecoveryPanel /> : null}
              {can("approve") ? <TaskApprovePanel /> : null}
              {can("approve") ? <TaskRejectPanel /> : null}
              {can("operate") ? <TaskExecutePanel /> : null}
              {can("operate") ? <TaskQueuePanel /> : null}
              {can("operate") ? <TaskCreatePanel /> : null}
              {can("operate") ? <TaskCreateExecutePanel /> : null}
              {can("operate") ? <TaskQueueProcessPanel /> : null}
              {can("operate") ? <TaskQueueProcessAllPanel /> : null}
              <TaskQueuePresencePanel />
              <TaskQueueRunningPanel />
              <TaskQueueCompletedPanel />
              <TaskQueueFailedPanel />
              <TaskQueueLatestPanel />
              <TaskQueueOldestPanel />
              <TaskQueueCountPanel />
              <TaskQueueEmptyPanel />
              <TaskQueueNextPanel />
              <TaskQueueRunningItemPanel />
              <TaskQueueFailedErrorPanel />
              <TaskQueueCompletedResultPanel />
              <TaskQueueOrderPanel />
              <TaskQueueQueuedItemsPanel />
              <TaskQueueCompletedItemsPanel />
              <TaskQueueFailedItemsPanel />
              <TaskQueueRunningItemsPanel />
              <TaskQueueItemByIdPanel />
              <TaskQueueProjectItemsPanel />
              <TaskQueueTaskItemsPanel />
              <TaskQueueWorkflowItemsPanel />
              <TaskQueueWorkflowLatestPanel />
              <TaskQueueWorkflowOldestPanel />
              <TaskQueueWorkflowCountPanel />
              <TaskQueueWorkflowEmptyPanel />
              <TaskQueueWorkflowNextPanel />
              <TaskQueueWorkflowRunningPanel />
              <TaskQueueWorkflowFailedErrorPanel />
              <TaskQueueWorkflowCompletedResultPanel />
              <TaskQueueWorkflowQueuedItemsPanel />
              <TaskQueueWorkflowCompletedItemsPanel />
            </>
          ) : null}
          {view === "logs" ? (
            <>
              <h2 className="text-lg font-semibold">Logs</h2>
              <p className="mt-2 text-sm leading-6 text-stone-600">
                Select a project task to view stored agent logs.
              </p>
              <LogsPanel />
            </>
          ) : null}
          {view === "artifacts" ? (
            <>
              <h2 className="text-lg font-semibold">Artifacts</h2>
              <p className="mt-2 text-sm leading-6 text-stone-600">
                Select a project task to view generated artifacts.
              </p>
              <ArtifactsPanel />
            </>
          ) : null}
          {view === "tests" ? (
            <>
              <h2 className="text-lg font-semibold">Tests</h2>
              <p className="mt-2 text-sm leading-6 text-stone-600">
                Select a project task to view QA test results.
              </p>
              <TestResultsPanel />
            </>
          ) : null}
          {view === "docker" ? (
            <>
              <h2 className="text-lg font-semibold">Docker</h2>
              <p className="mt-2 text-sm leading-6 text-stone-600">
                Select a project task to view Docker image information, container health, container logs, and Docker Compose start results.
              </p>
              <DockerImagesPanel />
              <ContainerHealthPanel />
              <ContainerLogsPanel />
              <ComposeStartPanel />
            </>
          ) : null}
          {view === "deployments" ? (
            <>
              <h2 className="text-lg font-semibold">Deployments</h2>
              <p className="mt-2 text-sm leading-6 text-stone-600">
                Select a project task to review and decide deployment approval, review registry push status, review staging deployment status, review staging verification results, and review deployment history.
              </p>
              <DeploymentsPanel canApprove={can("approve")} canOperate={can("operate")} />
              <RegistryPushPanel />
              <StagingDeploymentPanel />
              <StagingVerificationPanel />
              <DeploymentHistoryPanel />
            </>
          ) : null}
          {view === "github" ? (
            <>
              <h2 className="text-lg font-semibold">GitHub</h2>
              <p className="mt-2 text-sm leading-6 text-stone-600">
                Review GitHub connection status, the repository linked to a project, and published feature branch and pull request status.
              </p>
              <GithubRepositoryPanel />
              <GithubPublicationPanel />
            </>
          ) : null}
          {view === "usage" ? (
            <>
              <h2 className="text-lg font-semibold">Usage</h2>
              <p className="mt-2 text-sm leading-6 text-stone-600">
                Review model token usage and estimated cost.
              </p>
              <UsagePanel />
            </>
          ) : null}
          {view === "manual" ? (
            <>
              <h2 className="text-lg font-semibold">Manual requests</h2>
              <p className="mt-2 text-sm leading-6 text-stone-600">
                Run factory operations by hand, including agent steps, Docker actions, workflow controls, and custom local API requests.
              </p>
              <ManualRequestsPanel canRun={canUseManual} />
            </>
          ) : null}
          {view === "settings" ? (
            <>
              <h2 className="text-lg font-semibold">Settings</h2>
              <p className="mt-2 text-sm leading-6 text-stone-600">
                Review model provider configuration and execution limits.
              </p>
              <SettingsPanel />
            </>
          ) : null}
        </main>
      </div>
    </div>
  );
}
