import { existsSync } from "node:fs";
import { join } from "node:path";
import { withAgentResource } from "../agents/resources.js";
import { runArchitectAgent, type AgentRunResult } from "../agents/architect.js";
import { workflowRunIdentity } from "../iam/identity.js";
import { runDeveloperAgent, runDeveloperRepair } from "../agents/developer.js";
import { runDevopsAgent } from "../agents/devops.js";
import { executeQaTestPlan, qaExecutionRun } from "../agents/qa-execute.js";
import { createQaFailureReport, qaFailureReportRun } from "../agents/qa-report.js";
import { qaRepairCycleRun, runControlledRepairCycles } from "../agents/qa-repair.js";
import { runQaAgent } from "../agents/qa.js";
import type { FactoryConfig } from "../config.js";
import { createMonitoredLlmProvider } from "../llm/usage.js";
import type { LlmProvider } from "../llm/types.js";
import { buildWorkspaceImage } from "../projects/docker-build.js";
import { deploymentReportArtifact, dockerBuildReportFromResult } from "../projects/devops-documents.js";
import { verifyContainerHealth } from "../projects/docker-health.js";
import { captureContainerLogs } from "../projects/docker-logs.js";
import { startWorkspaceCompose } from "../projects/docker-compose-start.js";
import { containerNameFor, removeWorkspaceContainer, startWorkspaceContainer } from "../projects/docker-start.js";
import { withGeneratedAppPort } from "../projects/generated-port.js";
import type { AgentRunRecord, ProjectRecord, ProjectStore, TaskRecord, WorkflowRecord } from "../projects/store.js";
import { listWorkspaceFiles, workspacePathFor, writeWorkspaceFiles } from "../projects/workspace.js";
import { commitWorkspaceFiles } from "../projects/workspace-git.js";
import { approvalBlocksAdvance } from "./approval.js";
import { dependencyFor } from "./dependencies.js";
import type { WorkflowState } from "./states.js";

export interface WorkflowExecutionStep {
  state: WorkflowState;
  action: string;
  status: "succeeded" | "failed" | "waiting";
}

export interface WorkflowExecutionResult {
  workflow: WorkflowRecord;
  status: "waiting_for_approval" | "completed" | "failed";
  steps: WorkflowExecutionStep[];
  error: string | null;
}

export interface WorkflowExecutionContext {
  projects: ProjectStore;
  config: FactoryConfig;
  project: ProjectRecord;
  task: TaskRecord;
  provider: LlmProvider;
  steps: WorkflowExecutionStep[];
  workflow: WorkflowRecord;
  result: WorkflowExecutionResult | undefined;
  missing: boolean;
}

function saveStageRun(context: WorkflowExecutionContext, result: AgentRunResult): AgentRunRecord {
  return context.projects.saveAgentRun(
    context.project.id,
    context.task.id,
    result,
    workflowRunIdentity(context.workflow, context.project),
  );
}

function advance(projects: ProjectStore, workflow: WorkflowRecord): WorkflowRecord {
  const next = dependencyFor(workflow.state).nextState;
  if (!next) {
    return workflow;
  }
  return projects.updateWorkflowState(workflow.id, next) ?? workflow;
}

function latestRun(projects: ProjectStore, taskId: string, agentId: string) {
  return [...projects.listAgentRuns(taskId)].reverse().find((run) => run.agentId === agentId && run.status === "succeeded");
}

function fail(
  context: WorkflowExecutionContext,
  state: WorkflowState,
  action: string,
  error: string,
): WorkflowExecutionResult {
  context.steps.push({ state, action, status: "failed" });
  return { workflow: context.workflow, status: "failed", steps: context.steps, error };
}

export function createWorkflowExecutionContext(
  projects: ProjectStore,
  config: FactoryConfig,
  workflowId: string,
): WorkflowExecutionContext | undefined {
  const loaded = projects.getWorkflow(workflowId);
  if (!loaded) {
    return undefined;
  }

  const project = projects.getProject(loaded.projectId);
  const task = projects.getTask(loaded.taskId);
  if (!project || !task) {
    return undefined;
  }

  return {
    projects,
    config,
    project,
    task,
    provider: createMonitoredLlmProvider(config, projects),
    steps: [],
    workflow: loaded,
    result: undefined,
    missing: false,
  };
}

export function prepareWorkflowExecution(context: WorkflowExecutionContext): void {
  if (context.workflow.state === "COMPLETED") {
    context.result = { workflow: context.workflow, status: "completed", steps: context.steps, error: null };
    return;
  }

  if (context.workflow.state === "TASK_CREATED") {
    context.workflow = advance(context.projects, context.workflow);
    context.steps.push({ state: "ARCHITECTURE", action: "advance", status: "succeeded" });
  }
}

export async function runArchitectureStage(context: WorkflowExecutionContext): Promise<void> {
  if (context.result || context.workflow.state !== "ARCHITECTURE") {
    return;
  }

  const { projects, config, project, task, provider } = context;
  const architectureFailure = await withAgentResource(projects, "architect", project.id, task.id, async () => {
    const result = await runArchitectAgent(provider, {
      projectId: project.id,
      projectName: project.name,
      projectDescription: project.description,
      taskId: task.id,
      taskTitle: task.title,
      taskDescription: task.description,
    });
    saveStageRun(context, result);
    if (result.status !== "succeeded" || !result.architecture) {
      return fail(context, "ARCHITECTURE", "architect", "Architect Agent did not produce architecture.");
    }
    writeWorkspaceFiles(config.workspaceRoot, project.id, task.id, result.outputArtifacts);
    context.steps.push({ state: "ARCHITECTURE", action: "architect", status: "succeeded" });
    context.workflow = advance(projects, context.workflow);
    return undefined;
  });
  if (architectureFailure) {
    context.result = architectureFailure;
  }
}

export async function runDevelopmentStage(context: WorkflowExecutionContext): Promise<void> {
  if (context.result || context.workflow.state !== "DEVELOPMENT") {
    return;
  }

  const { projects, config, project, task, provider } = context;
  const developmentFailure = await withAgentResource(projects, "developer", project.id, task.id, async () => {
    const architectureRun = [...projects.listAgentRuns(task.id)]
      .reverse()
      .find((run) => run.agentId === "architect" && run.status === "succeeded" && run.result.architecture);
    if (!architectureRun?.result.architecture) {
      return fail(context, "DEVELOPMENT", "developer", "A successful Architect Agent run is required.");
    }
    const architectureMarkdown =
      architectureRun.result.outputArtifacts.find((artifact) => artifact.name === "architecture.md")?.content ??
      architectureRun.result.architecture.architecture;
    const result = await runDeveloperAgent(provider, {
      projectId: project.id,
      taskId: task.id,
      taskTitle: task.title,
      taskDescription: task.description,
      architectureRunId: architectureRun.id,
      architecture: architectureRun.result.architecture,
      architectureMarkdown,
    });
    saveStageRun(context, result);
    if (result.status !== "succeeded") {
      return fail(context, "DEVELOPMENT", "developer", "Developer Agent did not generate the application.");
    }
    const workspacePath = writeWorkspaceFiles(
      config.workspaceRoot,
      project.id,
      task.id,
      result.files ?? result.outputArtifacts,
    );
    commitWorkspaceFiles(workspacePath, `Generate application source for task ${task.id}`);
    context.steps.push({ state: "DEVELOPMENT", action: "developer", status: "succeeded" });
    context.workflow = advance(projects, context.workflow);
    return undefined;
  });
  if (developmentFailure) {
    context.result = developmentFailure;
  }
}

export async function runTestingStage(context: WorkflowExecutionContext): Promise<void> {
  if (context.result || context.workflow.state !== "TESTING") {
    return;
  }

  const { projects, config, project, task, provider } = context;
  const testingFailure = await withAgentResource(projects, "qa", project.id, task.id, async () => {
    const runs = projects.listAgentRuns(task.id);
    const architectureRun = [...runs]
      .reverse()
      .find((run) => run.agentId === "architect" && run.status === "succeeded" && run.result.architecture);
    const developerRun = [...runs]
      .reverse()
      .find((run) => run.agentId === "developer" && run.status === "succeeded");
    const files = developerRun?.result.files ?? developerRun?.result.outputArtifacts ?? [];
    if (!architectureRun?.result.architecture || !developerRun || files.length === 0) {
      return fail(context, "TESTING", "qa", "A successful Developer Agent run is required.");
    }
    const qaResult = await runQaAgent(provider, {
      projectId: project.id,
      taskId: task.id,
      taskTitle: task.title,
      taskDescription: task.description,
      architectureRunId: architectureRun.id,
      developerRunId: developerRun.id,
      architecture: architectureRun.result.architecture,
      files,
    });
    const qaStored = saveStageRun(context, qaResult);
    if (qaResult.status !== "succeeded" || !qaResult.testPlan) {
      return fail(context, "TESTING", "qa", "QA Agent did not produce a test plan.");
    }
    writeWorkspaceFiles(config.workspaceRoot, project.id, task.id, qaResult.outputArtifacts);
    const workspacePath = workspacePathFor(config.workspaceRoot, project.id, task.id);
    if (!existsSync(workspacePath)) {
      return fail(context, "TESTING", "qa", "Generated workspace is missing.");
    }
    const architectureMarkdown =
      architectureRun.result.outputArtifacts.find((artifact) => artifact.name === "architecture.md")?.content ??
      architectureRun.result.architecture.architecture;
    const testPlan = qaResult.testPlan;
    const architecture = architectureRun.result.architecture;
    const started = Date.now();
    const cycle = await runControlledRepairCycles({
      alreadyUsed: 0,
      execute: async () => {
        const execution = await withGeneratedAppPort(config.generatedAppPort, (port) =>
          executeQaTestPlan(workspacePath, testPlan, port),
        );
        const executionRun = qaExecutionRun({
          taskId: task.id,
          qaRunId: qaStored.id,
          architecture,
          execution,
          durationMs: 0,
        });
        const executionStored = saveStageRun(context, executionRun);
        writeWorkspaceFiles(config.workspaceRoot, project.id, task.id, executionRun.outputArtifacts);
        const report = createQaFailureReport(execution, testPlan);
        const reportRun = qaFailureReportRun({
          taskId: task.id,
          executionRunId: executionStored.id,
          architecture,
          report,
          durationMs: 0,
        });
        saveStageRun(context, reportRun);
        writeWorkspaceFiles(config.workspaceRoot, project.id, task.id, reportRun.outputArtifacts);
        return { passed: execution.passed, defectCount: report.defectCount };
      },
      repair: async () => {
        const reportRun = [...projects.listAgentRuns(task.id)]
          .reverse()
          .find((run) => run.agentId === "qa-report" && run.status === "succeeded" && run.result.failureReport);
        const workspace = listWorkspaceFiles(config.workspaceRoot, project.id, task.id);
        if (!reportRun?.result.failureReport || reportRun.result.failureReport.defectCount === 0 || !workspace) {
          return false;
        }
        const failureReport = reportRun.result.failureReport;
        const failureReportRunId = reportRun.id;
        const repaired = await withAgentResource(projects, "developer", project.id, task.id, () =>
          runDeveloperRepair(provider, {
            projectId: project.id,
            taskId: task.id,
            taskTitle: task.title,
            taskDescription: task.description,
            architectureRunId: architectureRun.id,
            architecture,
            architectureMarkdown,
            failureReportRunId,
            failureReport,
            currentFiles: workspace.files.map((file) => ({ name: file.path, content: file.content })),
          }),
        );
        saveStageRun(context, repaired);
        if (repaired.status !== "succeeded") {
          return false;
        }
        const repairedPath = writeWorkspaceFiles(
          config.workspaceRoot,
          project.id,
          task.id,
          repaired.files ?? repaired.outputArtifacts,
        );
        commitWorkspaceFiles(repairedPath, `Repair application defects for task ${task.id}`);
        return true;
      },
    });
    saveStageRun(context, qaRepairCycleRun({
        taskId: task.id,
        architecture,
        result: cycle,
        durationMs: Date.now() - started,
      }),);
    if (!cycle.passed) {
      return fail(context, "TESTING", "qa", "QA did not pass after the repair limit.");
    }
    context.steps.push({ state: "TESTING", action: "qa", status: "succeeded" });
    context.workflow = advance(projects, context.workflow);
    return undefined;
  });
  if (testingFailure) {
    context.result = testingFailure;
  }
}

export async function runDockerBuildStage(context: WorkflowExecutionContext): Promise<void> {
  if (context.result || context.workflow.state !== "DOCKER_BUILD") {
    return;
  }

  const { projects, config, project, task, provider } = context;
  const dockerFailure = await withAgentResource(projects, "devops", project.id, task.id, async () => {
    const developerRun = latestRun(projects, task.id, "developer");
    const files = listWorkspaceFiles(config.workspaceRoot, project.id, task.id)?.files ?? [];
    if (!developerRun || files.length === 0) {
      return fail(context, "DOCKER_BUILD", "devops", "A successful Developer Agent run is required.");
    }
    const result = await runDevopsAgent(provider, {
      projectId: project.id,
      taskId: task.id,
      taskTitle: task.title,
      taskDescription: task.description,
      developerRunId: developerRun.id,
      architecture: developerRun.result.architecture,
      files: files.map((file) => ({ name: file.path, content: file.content })),
    });
    saveStageRun(context, result);
    if (result.status !== "succeeded") {
      return fail(context, "DOCKER_BUILD", "devops", "DevOps Agent did not generate Docker files.");
    }
    const workspacePath = writeWorkspaceFiles(
      config.workspaceRoot,
      project.id,
      task.id,
      result.files ?? result.outputArtifacts,
    );
    commitWorkspaceFiles(workspacePath, `Generate Docker files for task ${task.id}`);
    if (!existsSync(join(workspacePath, "Dockerfile"))) {
      return fail(context, "DOCKER_BUILD", "docker-build", "A generated Dockerfile is required.");
    }
    const built = await buildWorkspaceImage(workspacePath, task.id);
    const buildReport = dockerBuildReportFromResult(built);
    saveStageRun(context, {
      taskId: task.id,
      agentId: "docker-build",
      status: "succeeded",
      inputReferences: [`project:${project.id}`, `task:${task.id}`],
      outputArtifacts: [
        { name: "docker-build.json", content: JSON.stringify(built, null, 2) },
        { name: "docker-build.log", content: built.logs },
        buildReport,
      ],
      architecture: null,
      dockerBuild: built,
      errors: [],
      durationMs: 0,
      modelUsage: null,
    });
    writeWorkspaceFiles(config.workspaceRoot, project.id, task.id, [buildReport]);
    context.steps.push({ state: "DOCKER_BUILD", action: "devops", status: "succeeded" });
    context.workflow = advance(projects, context.workflow);
    return undefined;
  });
  if (dockerFailure) {
    context.result = dockerFailure;
  }
}

export async function runContainerTestStage(context: WorkflowExecutionContext): Promise<void> {
  if (context.result || context.workflow.state !== "CONTAINER_TEST") {
    return;
  }

  const { projects, config, project, task } = context;
  const containerFailure = await withAgentResource(projects, "devops", project.id, task.id, async () => {
    const buildRun = [...projects.listAgentRuns(task.id)]
      .reverse()
      .find((run) => run.agentId === "docker-build" && run.status === "succeeded" && run.result.dockerBuild);
    if (!buildRun?.result.dockerBuild) {
      return fail(context, "CONTAINER_TEST", "docker-start", "A successful image build is required.");
    }
    await removeWorkspaceContainer(containerNameFor(task.id));
    const workspacePath = workspacePathFor(config.workspaceRoot, project.id, task.id);
    const useCompose = existsSync(join(workspacePath, "docker-compose.yml"));
    if (!useCompose && !existsSync(join(workspacePath, "Dockerfile"))) {
      return fail(context, "CONTAINER_TEST", "docker-start", "A generated Dockerfile is required.");
    }
    const startedContainer = useCompose
      ? await withGeneratedAppPort(config.generatedAppPort, async (port) => {
          const startedCompose = await startWorkspaceCompose(workspacePath, task.id, port);
          saveStageRun(context, {
            taskId: task.id,
            agentId: "docker-compose-start",
            status: "succeeded",
            inputReferences: [`project:${project.id}`, `task:${task.id}`, `compose:${startedCompose.projectName}`],
            outputArtifacts: [{ name: "docker-compose-start.json", content: JSON.stringify(startedCompose, null, 2) }],
            architecture: null,
            dockerComposeStart: startedCompose,
            errors: [],
            durationMs: 0,
            modelUsage: null,
          });
          return {
            containerName: startedCompose.containerName,
            containerId: startedCompose.containerId,
            imageTag: buildRun.result.dockerBuild?.imageTag ?? "",
            hostPort: startedCompose.hostPort,
            running: startedCompose.running,
          };
        })
      : await withGeneratedAppPort(config.generatedAppPort, (port) => startWorkspaceContainer(task.id, port));
    saveStageRun(context, {
      taskId: task.id,
      agentId: "docker-start",
      status: "succeeded",
      inputReferences: [`project:${project.id}`, `task:${task.id}`],
      outputArtifacts: [{ name: "docker-start.json", content: JSON.stringify(startedContainer, null, 2) }],
      architecture: null,
      dockerStart: startedContainer,
      errors: [],
      durationMs: 0,
      modelUsage: null,
    });
    const health = await verifyContainerHealth(task.id, startedContainer.hostPort, startedContainer.containerName);
    saveStageRun(context, {
      taskId: task.id,
      agentId: "docker-health",
      status: health.healthy ? "succeeded" : "failed",
      inputReferences: [`project:${project.id}`, `task:${task.id}`],
      outputArtifacts: [{ name: "docker-health.json", content: JSON.stringify(health, null, 2) }],
      architecture: null,
      dockerHealth: health,
      errors: health.healthy ? [] : ["Generated application container is not healthy."],
      durationMs: 0,
      modelUsage: null,
    });
    if (!health.healthy) {
      return fail(context, "CONTAINER_TEST", "docker-health", "Generated application container is not healthy.");
    }
    const captured = await captureContainerLogs(task.id, startedContainer.imageTag, startedContainer.containerName);
    saveStageRun(context, {
      taskId: task.id,
      agentId: "docker-logs",
      status: "succeeded",
      inputReferences: [`project:${project.id}`, `task:${task.id}`],
      outputArtifacts: [
        { name: "docker-logs.json", content: JSON.stringify(captured, null, 2) },
        { name: "docker-logs.log", content: captured.logs },
      ],
      architecture: null,
      dockerLogs: captured,
      errors: [],
      durationMs: 0,
      modelUsage: null,
    });
    context.steps.push({ state: "CONTAINER_TEST", action: "container-test", status: "succeeded" });
    context.workflow = advance(projects, context.workflow);
    return undefined;
  });
  if (containerFailure) {
    context.result = containerFailure;
  }
}

export function runHumanApprovalStage(context: WorkflowExecutionContext): void {
  if (context.result || context.workflow.state !== "HUMAN_APPROVAL") {
    return;
  }

  if (approvalBlocksAdvance(context.workflow.state, context.workflow.approvalStatus)) {
    context.steps.push({ state: "HUMAN_APPROVAL", action: "wait-for-approval", status: "waiting" });
    context.result = { workflow: context.workflow, status: "waiting_for_approval", steps: context.steps, error: null };
    return;
  }
  context.workflow = advance(context.projects, context.workflow);
  context.steps.push({ state: "DEPLOYMENT", action: "advance", status: "succeeded" });
}

export function runDeploymentStage(context: WorkflowExecutionContext): void {
  if (context.result || context.workflow.state !== "DEPLOYMENT") {
    return;
  }

  const { projects, config, project, task } = context;
  const buildRun = [...projects.listAgentRuns(task.id)]
    .reverse()
    .find((run) => run.agentId === "docker-build" && run.status === "succeeded" && run.result.dockerBuild);
  const startRun = [...projects.listAgentRuns(task.id)]
    .reverse()
    .find((run) => run.agentId === "docker-start" && run.status === "succeeded" && run.result.dockerStart);
  writeWorkspaceFiles(config.workspaceRoot, project.id, task.id, [
    deploymentReportArtifact({
      status: "succeeded",
      summary: "The approved workflow completed deployment.",
      containerName: startRun?.result.dockerStart?.containerName ?? null,
      image: buildRun?.result.dockerBuild?.imageTag ?? startRun?.result.dockerStart?.imageTag ?? null,
      hostPort: startRun?.result.dockerStart?.hostPort ?? null,
      running: startRun?.result.dockerStart?.running ?? null,
    }),
  ]);
  context.workflow = advance(projects, context.workflow);
  context.steps.push({ state: "COMPLETED", action: "deploy", status: "succeeded" });
}

export function finishWorkflowExecution(context: WorkflowExecutionContext): WorkflowExecutionResult {
  if (context.result) {
    return context.result;
  }
  if (context.workflow.state === "COMPLETED") {
    return { workflow: context.workflow, status: "completed", steps: context.steps, error: null };
  }
  return fail(context, context.workflow.state, "execute", "The workflow stopped before completion.");
}

export function failWorkflowExecution(context: WorkflowExecutionContext, error: unknown): WorkflowExecutionResult {
  const message = error instanceof Error ? error.message : "Workflow execution failed.";
  return fail(context, context.workflow.state, "execute", message);
}
