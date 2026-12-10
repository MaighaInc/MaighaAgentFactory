import { existsSync } from "node:fs";
import { join } from "node:path";
import { withAgentResource } from "../agents/resources.js";
import { runArchitectAgent } from "../agents/architect.js";
import { runDeveloperAgent, runDeveloperRepair } from "../agents/developer.js";
import { runDevopsAgent } from "../agents/devops.js";
import { executeQaTestPlan, qaExecutionRun } from "../agents/qa-execute.js";
import { createQaFailureReport, qaFailureReportRun } from "../agents/qa-report.js";
import { qaRepairCycleRun, runControlledRepairCycles } from "../agents/qa-repair.js";
import { runQaAgent } from "../agents/qa.js";
import type { FactoryConfig } from "../config.js";
import { createMonitoredLlmProvider } from "../llm/usage.js";
import { buildWorkspaceImage } from "../projects/docker-build.js";
import { deploymentReportArtifact, dockerBuildReportFromResult } from "../projects/devops-documents.js";
import { verifyContainerHealth } from "../projects/docker-health.js";
import { captureContainerLogs } from "../projects/docker-logs.js";
import { containerNameFor, removeWorkspaceContainer, startWorkspaceContainer } from "../projects/docker-start.js";
import { withGeneratedAppPort } from "../projects/generated-port.js";
import type { ProjectStore, WorkflowRecord } from "../projects/store.js";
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

export async function executeWorkflow(
  projects: ProjectStore,
  config: FactoryConfig,
  workflowId: string,
): Promise<WorkflowExecutionResult | undefined> {
  const loaded = projects.getWorkflow(workflowId);
  if (!loaded) {
    return undefined;
  }

  const project = projects.getProject(loaded.projectId);
  const task = projects.getTask(loaded.taskId);
  if (!project || !task) {
    return undefined;
  }

  const provider = createMonitoredLlmProvider(config, projects);
  const steps: WorkflowExecutionStep[] = [];
  let workflow = loaded;

  const fail = (state: WorkflowState, action: string, error: string): WorkflowExecutionResult => {
    steps.push({ state, action, status: "failed" });
    return { workflow, status: "failed", steps, error };
  };

  try {
    if (workflow.state === "COMPLETED") {
      return { workflow, status: "completed", steps, error: null };
    }

    if (workflow.state === "TASK_CREATED") {
      workflow = advance(projects, workflow);
      steps.push({ state: "ARCHITECTURE", action: "advance", status: "succeeded" });
    }

    if (workflow.state === "ARCHITECTURE") {
      const architectureFailure = await withAgentResource(projects, "architect", project.id, task.id, async () => {
        const result = await runArchitectAgent(provider, {
          projectId: project.id,
          projectName: project.name,
          projectDescription: project.description,
          taskId: task.id,
          taskTitle: task.title,
          taskDescription: task.description,
        });
        projects.saveAgentRun(project.id, task.id, result);
        if (result.status !== "succeeded" || !result.architecture) {
          return fail("ARCHITECTURE", "architect", "Architect Agent did not produce architecture.");
        }
        writeWorkspaceFiles(config.workspaceRoot, project.id, task.id, result.outputArtifacts);
        steps.push({ state: "ARCHITECTURE", action: "architect", status: "succeeded" });
        workflow = advance(projects, workflow);
        return undefined;
      });
      if (architectureFailure) {
        return architectureFailure;
      }
    }

    if (workflow.state === "DEVELOPMENT") {
      const developmentFailure = await withAgentResource(projects, "developer", project.id, task.id, async () => {
        const architectureRun = [...projects.listAgentRuns(task.id)]
          .reverse()
          .find((run) => run.agentId === "architect" && run.status === "succeeded" && run.result.architecture);
        if (!architectureRun?.result.architecture) {
          return fail("DEVELOPMENT", "developer", "A successful Architect Agent run is required.");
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
        projects.saveAgentRun(project.id, task.id, result);
        if (result.status !== "succeeded") {
          return fail("DEVELOPMENT", "developer", "Developer Agent did not generate the application.");
        }
        const workspacePath = writeWorkspaceFiles(
          config.workspaceRoot,
          project.id,
          task.id,
          result.files ?? result.outputArtifacts,
        );
        commitWorkspaceFiles(workspacePath, `Generate application source for task ${task.id}`);
        steps.push({ state: "DEVELOPMENT", action: "developer", status: "succeeded" });
        workflow = advance(projects, workflow);
        return undefined;
      });
      if (developmentFailure) {
        return developmentFailure;
      }
    }

    if (workflow.state === "TESTING") {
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
        return fail("TESTING", "qa", "A successful Developer Agent run is required.");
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
      const qaStored = projects.saveAgentRun(project.id, task.id, qaResult);
      if (qaResult.status !== "succeeded" || !qaResult.testPlan) {
        return fail("TESTING", "qa", "QA Agent did not produce a test plan.");
      }
      writeWorkspaceFiles(config.workspaceRoot, project.id, task.id, qaResult.outputArtifacts);
      const workspacePath = workspacePathFor(config.workspaceRoot, project.id, task.id);
      if (!existsSync(workspacePath)) {
        return fail("TESTING", "qa", "Generated workspace is missing.");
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
          const executionStored = projects.saveAgentRun(project.id, task.id, executionRun);
          writeWorkspaceFiles(config.workspaceRoot, project.id, task.id, executionRun.outputArtifacts);
          const report = createQaFailureReport(execution, testPlan);
          const reportRun = qaFailureReportRun({
            taskId: task.id,
            executionRunId: executionStored.id,
            architecture,
            report,
            durationMs: 0,
          });
          projects.saveAgentRun(project.id, task.id, reportRun);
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
          projects.saveAgentRun(project.id, task.id, repaired);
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
      projects.saveAgentRun(
        project.id,
        task.id,
        qaRepairCycleRun({
          taskId: task.id,
          architecture,
          result: cycle,
          durationMs: Date.now() - started,
        }),
      );
      if (!cycle.passed) {
        return fail("TESTING", "qa", "QA did not pass after the repair limit.");
      }
      steps.push({ state: "TESTING", action: "qa", status: "succeeded" });
      workflow = advance(projects, workflow);
      return undefined;
      });
      if (testingFailure) {
        return testingFailure;
      }
    }

    if (workflow.state === "DOCKER_BUILD") {
      const dockerFailure = await withAgentResource(projects, "devops", project.id, task.id, async () => {
      const developerRun = latestRun(projects, task.id, "developer");
      const files = listWorkspaceFiles(config.workspaceRoot, project.id, task.id)?.files ?? [];
      if (!developerRun || files.length === 0) {
        return fail("DOCKER_BUILD", "devops", "A successful Developer Agent run is required.");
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
      projects.saveAgentRun(project.id, task.id, result);
      if (result.status !== "succeeded") {
        return fail("DOCKER_BUILD", "devops", "DevOps Agent did not generate Docker files.");
      }
      const workspacePath = writeWorkspaceFiles(
        config.workspaceRoot,
        project.id,
        task.id,
        result.files ?? result.outputArtifacts,
      );
      commitWorkspaceFiles(workspacePath, `Generate Docker files for task ${task.id}`);
      if (!existsSync(join(workspacePath, "Dockerfile"))) {
        return fail("DOCKER_BUILD", "docker-build", "A generated Dockerfile is required.");
      }
      const built = await buildWorkspaceImage(workspacePath, task.id);
      const buildReport = dockerBuildReportFromResult(built);
      projects.saveAgentRun(project.id, task.id, {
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
      steps.push({ state: "DOCKER_BUILD", action: "devops", status: "succeeded" });
      workflow = advance(projects, workflow);
      return undefined;
      });
      if (dockerFailure) {
        return dockerFailure;
      }
    }

    if (workflow.state === "CONTAINER_TEST") {
      const containerFailure = await withAgentResource(projects, "devops", project.id, task.id, async () => {
      const buildRun = [...projects.listAgentRuns(task.id)]
        .reverse()
        .find((run) => run.agentId === "docker-build" && run.status === "succeeded" && run.result.dockerBuild);
      if (!buildRun?.result.dockerBuild) {
        return fail("CONTAINER_TEST", "docker-start", "A successful image build is required.");
      }
      await removeWorkspaceContainer(containerNameFor(task.id));
      const startedContainer = await withGeneratedAppPort(config.generatedAppPort, (port) =>
        startWorkspaceContainer(task.id, port),
      );
      projects.saveAgentRun(project.id, task.id, {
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
      const health = await verifyContainerHealth(task.id, startedContainer.hostPort);
      projects.saveAgentRun(project.id, task.id, {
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
        return fail("CONTAINER_TEST", "docker-health", "Generated application container is not healthy.");
      }
      const captured = await captureContainerLogs(task.id, startedContainer.imageTag);
      projects.saveAgentRun(project.id, task.id, {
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
      steps.push({ state: "CONTAINER_TEST", action: "container-test", status: "succeeded" });
      workflow = advance(projects, workflow);
      return undefined;
      });
      if (containerFailure) {
        return containerFailure;
      }
    }

    if (workflow.state === "HUMAN_APPROVAL") {
      if (approvalBlocksAdvance(workflow.state, workflow.approvalStatus)) {
        steps.push({ state: "HUMAN_APPROVAL", action: "wait-for-approval", status: "waiting" });
        return { workflow, status: "waiting_for_approval", steps, error: null };
      }
      workflow = advance(projects, workflow);
      steps.push({ state: "DEPLOYMENT", action: "advance", status: "succeeded" });
    }

    if (workflow.state === "DEPLOYMENT") {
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
      workflow = advance(projects, workflow);
      steps.push({ state: "COMPLETED", action: "deploy", status: "succeeded" });
    }

    if (workflow.state === "COMPLETED") {
      return { workflow, status: "completed", steps, error: null };
    }

    return fail(workflow.state, "execute", "The workflow stopped before completion.");
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Workflow execution failed.";
    return fail(workflow.state, "execute", message);
  }
}
