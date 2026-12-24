import { randomUUID } from "node:crypto";
import { runArchitectAgent, type AgentRunResult } from "../agents/architect.js";
import { runDeveloperAgent } from "../agents/developer.js";
import { runDevopsAgent } from "../agents/devops.js";
import { withAgentResource } from "../agents/resources.js";
import { runQaAgent } from "../agents/qa.js";
import type { FactoryConfig } from "../config.js";
import { createMonitoredLlmProvider } from "../llm/usage.js";
import { writeWorkspaceFiles } from "../projects/workspace.js";
import type { ProjectRecord, ProjectStore, ProvisionedAgentRecord, TaskRecord } from "../projects/store.js";
import { requiredPermissionsFor } from "./agent-service.js";
import type { IamActor } from "./middleware.js";

export interface ExecuteAgentRequest {
  projectId: string;
  taskId?: string;
  title?: string;
  description?: string;
  input?: string;
}

export interface ExecuteAgentDependencies {
  projects: ProjectStore;
  config: FactoryConfig;
  agent: ProvisionedAgentRecord;
  actor: IamActor;
  requestId: string;
  sourceIp: string;
}

export interface ExecuteAgentResponse {
  status: number;
  body: Record<string, unknown>;
}

function denyExecution(
  deps: ExecuteAgentDependencies,
  status: number,
  error: string,
  message: string,
  reason: string,
  extra: { projectId?: string; detail?: Record<string, unknown> } = {},
): ExecuteAgentResponse {
  const { projects, agent, actor } = deps;
  projects.recordAuditEvent({
    organizationId: actor.organizationId,
    actorSubject: actor.subject,
    actorEmail: actor.email,
    actorType: actor.subjectType,
    action: "agents:execute",
    targetType: "agent",
    targetId: agent.id,
    outcome: "denied",
    permission: "agents:execute",
    projectId: extra.projectId ?? null,
    requestId: deps.requestId,
    sourceIp: deps.sourceIp,
    detail: { reason, agentId: agent.id, agentType: agent.agentType, ...extra.detail },
  });
  return { status, body: { error, message } };
}

function parseExecutionRequest(body: unknown): { ok: true; request: ExecuteAgentRequest } | { ok: false; message: string } {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { ok: false, message: "Send a JSON object." };
  }
  const raw = body as Record<string, unknown>;
  if (typeof raw.projectId !== "string" || !/^[A-Za-z0-9._:-]{1,128}$/.test(raw.projectId)) {
    return { ok: false, message: "projectId is required." };
  }
  const request: ExecuteAgentRequest = { projectId: raw.projectId };
  for (const field of ["taskId", "title", "description", "input"] as const) {
    const value = raw[field];
    if (value === undefined) {
      continue;
    }
    if (typeof value !== "string" || value.length > 4000) {
      return { ok: false, message: `${field} must be a string of at most 4000 characters.` };
    }
    request[field] = value;
  }
  return { ok: true, request };
}

function latestRun(projects: ProjectStore, taskId: string, agentType: string): ReturnType<ProjectStore["listAgentRuns"]>[number] | undefined {
  return [...projects.listAgentRuns(taskId)]
    .reverse()
    .find((run) => (run.agentType === agentType || run.agentId === agentType) && run.status === "succeeded");
}

// Runs one provisioned agent on one task. Checks agent status, project scope,
// and granted permissions before any model call, then records the execution
// identity and audit events.
export async function executeProvisionedAgent(
  deps: ExecuteAgentDependencies,
  rawBody: unknown,
): Promise<ExecuteAgentResponse> {
  const { projects, config, agent, actor } = deps;
  const parsed = parseExecutionRequest(rawBody);
  if (!parsed.ok) {
    return { status: 400, body: { error: "invalid_execution_request", message: parsed.message } };
  }
  const request = parsed.request;

  if (agent.organizationId !== actor.organizationId) {
    return denyExecution(deps, 403, "cross_tenant_access_denied", "The agent belongs to another organization.", "cross_tenant");
  }
  const project = projects.getProject(request.projectId);
  if (!project) {
    return { status: 404, body: { error: "not_found", message: "The project was not found." } };
  }
  if (project.organizationId !== actor.organizationId) {
    return denyExecution(deps, 403, "cross_tenant_access_denied", "The project belongs to another organization.", "cross_tenant", {
      projectId: project.id,
    });
  }
  if (agent.status !== "active") {
    return denyExecution(deps, 409, "agent_disabled", "This agent is disabled.", "agent_disabled", { projectId: project.id });
  }
  if (agent.allowedProjectIds !== null && !agent.allowedProjectIds.includes(project.id)) {
    return denyExecution(deps, 403, "agent_scope_denied", "This agent is not allowed to use this project.", "agent_scope_denied", {
      projectId: project.id,
      detail: { allowedProjectIds: agent.allowedProjectIds },
    });
  }
  const missingPermissions = requiredPermissionsFor(agent.agentType).filter((permission) => !agent.permissions.includes(permission));
  if (missingPermissions.length > 0) {
    return denyExecution(
      deps,
      403,
      "agent_permission_denied",
      "The agent does not have the permissions its type needs.",
      "agent_permission_denied",
      { projectId: project.id, detail: { missingPermissions } },
    );
  }

  let task: TaskRecord | undefined;
  if (request.taskId !== undefined) {
    task = projects.getTask(request.taskId);
    if (!task || task.projectId !== project.id) {
      return { status: 404, body: { error: "not_found", message: "The task was not found in this project." } };
    }
  } else {
    const text = (request.input ?? request.description ?? "").trim();
    task = projects.createTask(project.id, {
      title: (request.title ?? (text === "" ? `Agent run: ${agent.name}` : text.slice(0, 80))).trim(),
      description: request.description?.trim() || text || `Execute ${agent.name} on project ${project.name}.`,
    });
    if (!task) {
      return { status: 404, body: { error: "not_found", message: "The task could not be created." } };
    }
  }

  const executionId = randomUUID();
  const baseAudit = {
    organizationId: actor.organizationId,
    actorSubject: actor.subject,
    actorEmail: actor.email,
    actorType: actor.subjectType,
    permission: "agents:execute",
    projectId: project.id,
    requestId: deps.requestId,
    sourceIp: deps.sourceIp,
  };
  projects.recordAuditEvent({
    ...baseAudit,
    action: "agent.execution.started",
    targetType: "execution",
    targetId: executionId,
    outcome: "succeeded",
    detail: {
      agentId: agent.id,
      agentType: agent.agentType,
      projectId: project.id,
      taskId: task.id,
      serviceIdentityId: agent.serviceIdentityId,
      initiatingUserId: actor.subject,
    },
  });

  const provider = createMonitoredLlmProvider(config, projects);
  const { project: runProject, task: runTask } = { project, task };

  type RunOutcome = { result: AgentRunResult } | { dependency: string };
  const outcome = await withAgentResource(projects, agent.agentType, runProject.id, runTask.id, async (): Promise<RunOutcome> => {
    if (agent.agentType === "architect") {
      const result = await runArchitectAgent(provider, {
        projectId: runProject.id,
        projectName: runProject.name,
        projectDescription: runProject.description,
        taskId: runTask.id,
        taskTitle: runTask.title,
        taskDescription: runTask.description,
      });
      return { result };
    }
    if (agent.agentType === "developer") {
      const architectureRun = latestRun(projects, runTask.id, "architect");
      if (!architectureRun?.result.architecture) {
        return { dependency: "A successful Architect Agent run is required on this task." };
      }
      const architectureMarkdown =
        architectureRun.result.outputArtifacts.find((artifact) => artifact.name === "architecture.md")?.content ??
        architectureRun.result.architecture.architecture;
      const result = await runDeveloperAgent(provider, {
        projectId: runProject.id,
        taskId: runTask.id,
        taskTitle: runTask.title,
        taskDescription: runTask.description,
        architectureRunId: architectureRun.id,
        architecture: architectureRun.result.architecture,
        architectureMarkdown,
      });
      return { result };
    }
    if (agent.agentType === "qa") {
      const architectureRun = latestRun(projects, runTask.id, "architect");
      const developerRun = latestRun(projects, runTask.id, "developer");
      const files = developerRun?.result.files ?? developerRun?.result.outputArtifacts ?? [];
      if (!architectureRun?.result.architecture || !developerRun || files.length === 0) {
        return { dependency: "Successful Architect and Developer Agent runs are required on this task." };
      }
      const result = await runQaAgent(provider, {
        projectId: runProject.id,
        taskId: runTask.id,
        taskTitle: runTask.title,
        taskDescription: runTask.description,
        architectureRunId: architectureRun.id,
        developerRunId: developerRun.id,
        architecture: architectureRun.result.architecture,
        files,
      });
      return { result };
    }
    const developerRun = latestRun(projects, runTask.id, "developer");
    const files = developerRun?.result.files ?? developerRun?.result.outputArtifacts ?? [];
    if (!developerRun || files.length === 0) {
      return { dependency: "A successful Developer Agent run is required on this task." };
    }
    const result = await runDevopsAgent(provider, {
      projectId: runProject.id,
      taskId: runTask.id,
      taskTitle: runTask.title,
      taskDescription: runTask.description,
      developerRunId: developerRun.id,
      architecture: developerRun.result.architecture,
      files: files.map((file) => ({ name: file.name, content: file.content })),
    });
    return { result };
  });

  if ("dependency" in outcome) {
    projects.recordAuditEvent({
      ...baseAudit,
      action: "agent.execution.completed",
      targetType: "execution",
      targetId: executionId,
      outcome: "failed",
      detail: { agentId: agent.id, projectId: project.id, taskId: task.id, reason: "dependency_run_missing" },
    });
    return {
      status: 409,
      body: {
        error: "dependency_run_missing",
        message: outcome.dependency,
        execution: { id: executionId, agentId: agent.id, projectId: project.id, taskId: task.id, status: "failed" },
      },
    };
  }

  const result = outcome.result;
  const saved = projects.saveAgentRun(
    project.id,
    task.id,
    { ...result, agentId: agent.id },
    {
      executionId,
      workflowId: null,
      organizationId: actor.organizationId,
      workspaceId: project.workspaceId,
      agentType: agent.agentType,
      initiatingUserId: actor.subject,
      serviceIdentityId: agent.serviceIdentityId,
      grantedPermissions: agent.permissions,
    },
  );
  let workspacePath: string | null = null;
  if (result.status === "succeeded") {
    const files = result.files ?? result.outputArtifacts;
    if (files.length > 0) {
      workspacePath = writeWorkspaceFiles(config.workspaceRoot, project.id, task.id, files);
    }
  }
  projects.recordAuditEvent({
    ...baseAudit,
    action: "agent.execution.completed",
    targetType: "execution",
    targetId: executionId,
    outcome: result.status === "succeeded" ? "succeeded" : "failed",
    detail: {
      agentId: agent.id,
      agentType: agent.agentType,
      projectId: project.id,
      taskId: task.id,
      runId: saved.id,
      status: result.status,
      serviceIdentityId: agent.serviceIdentityId,
      initiatingUserId: actor.subject,
    },
  });

  return {
    status: result.status === "succeeded" ? 201 : 502,
    body: {
      execution: saved,
      project,
      task,
      workspace: workspacePath,
    },
  };
}
