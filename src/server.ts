import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import { runArchitectAgent, type AgentRunResult } from "./agents/architect.js";
import { executeProvisionedAgent } from "./iam/agent-execution.js";
import { ensureDefaultAgents, parseCreateAgentInput, parseUpdateAgentInput } from "./iam/agent-service.js";
import { IamClient, IamError } from "./iam/client.js";
import { authorizeIamRequest, isPublicIamPath, type IamActor } from "./iam/middleware.js";
import { findRegisteredAgent, listRegisteredAgents } from "./agents/registry.js";
import { getAgentPerformance, listAgentPerformance } from "./agents/performance.js";
import { getAgentResource, listAgentResources, withAgentResource } from "./agents/resources.js";
import { runDeveloperAgent, runDeveloperRepair } from "./agents/developer.js";
import { runDevopsAgent } from "./agents/devops.js";
import { executeQaTestPlan, qaExecutionRun } from "./agents/qa-execute.js";
import { createQaFailureReport, qaFailureReportRun } from "./agents/qa-report.js";
import { qaRepairCycleRun, runControlledRepairCycles } from "./agents/qa-repair.js";
import { runQaAgent } from "./agents/qa.js";
import { actorRoleFor, requestIdFor, sourceIpFor } from "./audit.js";
import { AuthFlow } from "./auth/flow.js";
import { isOidcConfigured, OidcError } from "./auth/oidc.js";
import { hasPermission, requiredPermission } from "./auth/roles.js";
import { csrfHeaderName, csrfTokenValid, parseCookies, sessionCookieName, stateCookieName } from "./auth/sessions.js";
import type { FactoryConfig } from "./config.js";
import { buildHealthResponse } from "./health.js";
import { describeFactorySettings } from "./settings.js";
import { describeLlmStatus } from "./llm/create-provider.js";
import { createMonitoredLlmProvider, usageSummaryResponse } from "./llm/usage.js";
import { LlmError } from "./llm/types.js";
import { parseCompletionRequest } from "./llm/validation.js";
import type { createLogger } from "./logger.js";
import type { ProjectStore } from "./projects/store.js";
import {
  parseSubmitRequirement,
  RequirementValidationError,
  taskTitleFromRequirement,
} from "./projects/requirement-validation.js";
import { parseCreateTask, parseTaskStatus, TaskValidationError } from "./projects/task-validation.js";
import { parseCreateProject, ProjectValidationError } from "./projects/validation.js";
import { buildWorkspaceImage } from "./projects/docker-build.js";
import {
  deploymentReportArtifact,
  dockerBuildFailureReport,
  dockerBuildReportFromResult,
} from "./projects/devops-documents.js";
import { pushWorkspaceImage } from "./projects/docker-registry.js";
import { startStagingContainer } from "./projects/docker-staging.js";
import { verifyStagingDeployment } from "./projects/docker-verify.js";
import { startWorkspaceCompose } from "./projects/docker-compose-start.js";
import { containerNameFor, removeWorkspaceContainer, startWorkspaceContainer } from "./projects/docker-start.js";
import { withGeneratedAppPort } from "./projects/generated-port.js";
import { verifyContainerHealth } from "./projects/docker-health.js";
import { captureContainerLogs } from "./projects/docker-logs.js";
import { dependencyFor, parseAdvanceTarget } from "./workflow/dependencies.js";
import { workflowTimeoutStatus } from "./workflow/timeouts.js";
import { workflowRecoveryPlan } from "./workflow/recovery.js";
import { approvalBlocksAdvance, parseApprovalReason } from "./workflow/approval.js";
import { executeWorkflow } from "./workflow/execute.js";
import {
  beginWorkflowExecution,
  concurrencyStatus,
  endWorkflowExecution,
  listRunningWorkflows,
  parseWorkflowIds,
  workflowExecutionBlock,
} from "./workflow/parallel.js";
import { parseQueueProcessAll, parseQueueWorkflowIds, processWorkflowQueue } from "./workflow/queue.js";
import {
  createGithubPullRequest,
  createGithubRepository,
  describeGithubStatus,
  getGithubRepository,
  GithubError,
  listGithubRepositories,
} from "./github/client.js";
import {
  GithubValidationError,
  parseGithubCreate,
  parseGithubLink,
  repositoryNameForProject,
} from "./github/validation.js";
import type { ExecutionIdentity, ProjectRecord, RequestAudit, TaskRecord, WorkflowRecord } from "./projects/store.js";
import { runWorkspaceApplication } from "./projects/run-workspace.js";
import { listAllWorkspaces, listProjectWorkspaces, listWorkspaceFiles, writeWorkspaceFiles, workspacePathFor } from "./projects/workspace.js";
import { existsSync } from "node:fs";
import { join } from "node:path";
import {
  commitWorkspaceFiles,
  featureBranchForTask,
  preparePullRequestBranch,
  publishWorkspaceBranch,
} from "./projects/workspace-git.js";

type Logger = ReturnType<typeof createLogger>;

const maxBodyBytes = 32_768;

function sendJson(response: ServerResponse, statusCode: number, body: unknown): void {
  response.writeHead(statusCode, { "content-type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(body));
}

function sendJsonWithCookies(
  response: ServerResponse,
  statusCode: number,
  body: unknown,
  cookies: string[],
): void {
  response.writeHead(statusCode, {
    "content-type": "application/json; charset=utf-8",
    "set-cookie": cookies,
  });
  response.end(JSON.stringify(body));
}

function authErrorStatus(error: OidcError): number {
  return error.code === "auth_not_configured" ? 503 : error.code === "invalid_auth" ? 400 : 502;
}

async function readOptionalJsonBody(request: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  let size = 0;

  for await (const chunk of request) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += buffer.length;
    if (size > maxBodyBytes) {
      throw new GithubValidationError("Request body is too large.");
    }
    chunks.push(buffer);
  }

  if (chunks.length === 0) {
    return undefined;
  }

  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8")) as unknown;
  } catch {
    throw new GithubValidationError("Request body must be valid JSON.");
  }
}

async function readJsonBody(request: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  let size = 0;

  for await (const chunk of request) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += buffer.length;
    if (size > maxBodyBytes) {
      throw new ProjectValidationError("Request body is too large.");
    }
    chunks.push(buffer);
  }

  if (chunks.length === 0) {
    throw new ProjectValidationError("Request body is required.");
  }

  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8")) as unknown;
  } catch {
    throw new ProjectValidationError("Request body must be valid JSON.");
  }
}

export function createFactoryServer(
  config: FactoryConfig,
  logger: Logger,
  projects: ProjectStore,
  now?: () => number,
): Server {
  const auth = new AuthFlow(config, now);
  const iam =
    config.iamIssuer === ""
      ? null
      : new IamClient({
          issuer: config.iamIssuer,
          audience: config.iamAudience,
          jwksUrl: config.iamJwksUrl,
          authzUrl: config.iamAuthzUrl,
          timeoutMs: config.iamTimeoutMs,
          ...(now ? { now } : {}),
        });
  return createServer((request, response) => {
    void handleRequest(request, response, config, logger, projects, auth, iam);
  });
}

async function handleRequest(
  request: IncomingMessage,
  response: ServerResponse,
  config: FactoryConfig,
  logger: Logger,
  projects: ProjectStore,
  auth: AuthFlow,
  iam: IamClient | null,
): Promise<void> {
  const method = request.method ?? "GET";
  const url = new URL(request.url ?? "/", `http://${config.apiHost}`);
  const requestId = requestIdFor(request);
  response.setHeader("x-request-id", requestId);
  const dashboardOrigin = new URL(config.dashboardUrl).origin;
  const requestOrigin = typeof request.headers.origin === "string" ? request.headers.origin : "";
  const originAllowed = requestOrigin === "" || requestOrigin === dashboardOrigin;
  if (requestOrigin !== "") {
    response.setHeader("vary", "Origin");
    if (originAllowed) {
      response.setHeader("access-control-allow-origin", requestOrigin);
      response.setHeader("access-control-allow-credentials", "true");
    }
  }
  const unsafeMethod = method !== "GET" && method !== "HEAD" && method !== "OPTIONS";

  logger.info("request received", {
    method,
    path: url.pathname,
  });

  try {
    if (method === "OPTIONS") {
      if (!originAllowed) {
        sendJson(response, 403, {
          error: "origin_not_allowed",
          message: "The request origin is not allowed.",
        });
        return;
      }
      response.setHeader("access-control-allow-methods", "GET, POST, PATCH, OPTIONS");
      response.setHeader(
        "access-control-allow-headers",
        "content-type, x-request-id, x-csrf-token, authorization, x-organization-id, x-workspace-id, x-iam-project-id",
      );
      response.setHeader("access-control-max-age", "600");
      response.writeHead(204);
      response.end();
      return;
    }

    if (unsafeMethod && !originAllowed) {
      sendJson(response, 403, {
        error: "origin_not_allowed",
        message: "The request origin is not allowed.",
      });
      return;
    }

    if (method === "GET" && url.pathname === "/health") {
      sendJson(response, 200, buildHealthResponse(config.factoryName));
      return;
    }

    let iamActor: IamActor | null = null;
    let iamBody: unknown = undefined;
    if (iam && !isPublicIamPath(url.pathname)) {
      try {
        const gate = await authorizeIamRequest(iam, projects, {
          method,
          pathname: url.pathname,
          headers: request.headers,
          requestId,
          sourceIp: sourceIpFor(request),
          ...(method === "POST" && /^\/agents\/[^/]+\/execute$/.test(url.pathname)
            ? { readBody: () => readJsonBody(request) }
            : {}),
        });
        if (!gate.ok) {
          sendJson(response, gate.status, { error: gate.error, message: gate.message, ...(gate.extra ?? {}) });
          return;
        }
        iamActor = gate.actor;
        iamBody = gate.body;
      } catch (error) {
        if (error instanceof IamError) {
          sendJson(response, error.status, { error: error.code, message: error.message });
          return;
        }
        throw error;
      }
    }

    const session = auth.sessionFromCookieHeader(request.headers.cookie);
    const currentAudit = (): RequestAudit => ({
      actorSubject: iamActor?.subject ?? session?.user.subject ?? "local",
      actorEmail: iamActor?.email ?? session?.user.email ?? "",
      actorRole: iamActor ? "iam" : session ? actorRoleFor(session.user.roles) : "local",
      requestId,
      sourceIp: sourceIpFor(request),
    });
    const iamOrgProjectIds = (): string[] =>
      iamActor ? projects.listProjects(iamActor.organizationId).map((project) => project.id) : [];
    const saveProjectRun = (
      actor: IamActor | null,
      project: ProjectRecord,
      task: TaskRecord,
      result: AgentRunResult,
      identityOverride?: ExecutionIdentity,
    ) => {
      const identity: ExecutionIdentity | undefined =
        identityOverride ??
        (actor
          ? {
              organizationId: actor.organizationId,
              workspaceId: project.workspaceId,
              agentType: result.agentId,
              initiatingUserId: actor.subject,
              serviceIdentityId: null,
              grantedPermissions: ["workflow:execute"],
            }
          : undefined);
      return projects.saveAgentRun(project.id, task.id, result, identity);
    };

    if (iamActor) {
      const actor = iamActor;
      const orgId = actor.organizationId;
      const auditContext = {
        organizationId: orgId,
        actorSubject: actor.subject,
        actorEmail: actor.email,
        actorType: actor.subjectType,
        requestId,
        sourceIp: sourceIpFor(request),
      };
      const validateProjectScope = (allowedProjectIds: unknown): string | null => {
        if (!Array.isArray(allowedProjectIds)) {
          return null;
        }
        for (const projectId of allowedProjectIds) {
          const project = typeof projectId === "string" ? projects.getProject(projectId) : undefined;
          if (!project || project.organizationId !== orgId) {
            return "allowedProjectIds must list projects in this organization.";
          }
        }
        return null;
      };

      if (method === "GET" && url.pathname === "/audit-events") {
        const limitRaw = url.searchParams.get("limit");
        const limit = limitRaw === null ? 100 : Number(limitRaw);
        sendJson(response, 200, { events: projects.listAuditEvents(orgId, Number.isFinite(limit) ? limit : 100) });
        return;
      }

      if (method === "GET" && url.pathname === "/executions") {
        sendJson(response, 200, { executions: projects.listAgentRunsByOrganization(orgId) });
        return;
      }

      const executionMatch = /^\/executions\/([^/]+)$/.exec(url.pathname);
      if (method === "GET" && executionMatch?.[1]) {
        const run = projects.getAgentRun(decodeURIComponent(executionMatch[1]));
        if (!run || run.organizationId !== orgId) {
          sendJson(response, 404, { error: "not_found" });
          return;
        }
        sendJson(response, 200, { execution: run });
        return;
      }

      if (method === "GET" && url.pathname === "/agents") {
        sendJson(response, 200, { agents: ensureDefaultAgents(projects, orgId, actor.workspaceId, actor.subject) });
        return;
      }

      if (method === "POST" && url.pathname === "/agents") {
        const parsed = parseCreateAgentInput(await readJsonBody(request));
        if (!parsed.ok) {
          sendJson(response, 400, { error: "invalid_agent", message: parsed.message });
          return;
        }
        const scopeError = validateProjectScope(parsed.input.allowedProjectIds);
        if (scopeError) {
          sendJson(response, 400, { error: "invalid_project_scope", message: scopeError });
          return;
        }
        const agent = projects.createProvisionedAgent(orgId, actor.workspaceId, parsed.input, actor.subject);
        projects.recordAuditEvent({
          ...auditContext,
          action: "agent.created",
          targetType: "agent",
          targetId: agent.id,
          outcome: "succeeded",
          permission: "agents:create",
          projectId: null,
          detail: {
            agentType: agent.agentType,
            permissions: agent.permissions,
            allowedProjectIds: agent.allowedProjectIds,
            serviceIdentityId: agent.serviceIdentityId,
          },
        });
        sendJson(response, 201, { agent });
        return;
      }

      const agentExecutionsMatch = /^\/agents\/([^/]+)\/executions$/.exec(url.pathname);
      if (method === "GET" && agentExecutionsMatch?.[1]) {
        const agentId = decodeURIComponent(agentExecutionsMatch[1]);
        const agent = projects.getProvisionedAgent(agentId);
        if (!agent || agent.organizationId !== orgId) {
          sendJson(response, 404, { error: "not_found" });
          return;
        }
        sendJson(response, 200, { agentId, executions: projects.listAgentRunsForAgent(agentId, orgId) });
        return;
      }

      const agentExecuteMatch = /^\/agents\/([^/]+)\/execute$/.exec(url.pathname);
      if (method === "POST" && agentExecuteMatch?.[1]) {
        const agentId = decodeURIComponent(agentExecuteMatch[1]);
        const agent = projects.getProvisionedAgent(agentId);
        if (!agent || agent.organizationId !== orgId) {
          sendJson(response, 404, { error: "not_found" });
          return;
        }
        const outcome = await executeProvisionedAgent(
          { projects, config, agent, actor, requestId, sourceIp: sourceIpFor(request) },
          iamBody,
        );
        sendJson(response, outcome.status, outcome.body);
        return;
      }

      const iamAgentMatch = /^\/agents\/([^/]+)$/.exec(url.pathname);
      if (iamAgentMatch?.[1] && iamAgentMatch[1] !== "performance" && iamAgentMatch[1] !== "resources") {
        const agentId = decodeURIComponent(iamAgentMatch[1]);
        const agent = projects.getProvisionedAgent(agentId);
        if (!agent || agent.organizationId !== orgId) {
          sendJson(response, 404, { error: "not_found" });
          return;
        }
        if (method === "GET") {
          sendJson(response, 200, { agent });
          return;
        }
        if (method === "PATCH") {
          const parsed = parseUpdateAgentInput(await readJsonBody(request));
          if (!parsed.ok) {
            sendJson(response, 400, { error: "invalid_agent", message: parsed.message });
            return;
          }
          const scopeError = validateProjectScope(parsed.patch.allowedProjectIds);
          if (scopeError) {
            sendJson(response, 400, { error: "invalid_project_scope", message: scopeError });
            return;
          }
          const updated = projects.updateProvisionedAgent(agentId, parsed.patch);
          if (!updated) {
            sendJson(response, 404, { error: "not_found" });
            return;
          }
          projects.recordAuditEvent({
            ...auditContext,
            action: "agent.configured",
            targetType: "agent",
            targetId: updated.id,
            outcome: "succeeded",
            permission: "agents:configure",
            projectId: null,
            detail: {
              agentType: updated.agentType,
              permissions: updated.permissions,
              allowedProjectIds: updated.allowedProjectIds,
              serviceIdentityId: updated.serviceIdentityId,
              status: updated.status,
            },
          });
          sendJson(response, 200, { agent: updated });
          return;
        }
      }
    }
    const publicAuthPath =
      url.pathname === "/auth/login" ||
      url.pathname === "/auth/callback" ||
      url.pathname === "/auth/session" ||
      url.pathname === "/auth/logout";
    if (auth.configured && !publicAuthPath && session === null) {
      const body = {
        error: "authentication_required",
        message: "Sign in to use this route.",
      };
      const sessionCookiePresent = (parseCookies(request.headers.cookie)[sessionCookieName] ?? "") !== "";
      if (sessionCookiePresent) {
        sendJsonWithCookies(response, 401, body, [auth.clearSessionCookie()]);
      } else {
        sendJson(response, 401, body);
      }
      return;
    }

    if (
      auth.configured &&
      session !== null &&
      unsafeMethod &&
      !csrfTokenValid(session.csrfToken, request.headers[csrfHeaderName])
    ) {
      sendJson(response, 403, {
        error: "csrf_token_invalid",
        message: "Send the x-csrf-token header from GET /auth/session with this request.",
      });
      return;
    }

    if (auth.configured && session !== null && !publicAuthPath) {
      const permission = requiredPermission(method, url.pathname);
      if (!hasPermission(session.user.roles, permission)) {
        sendJson(response, 403, {
          error: "role_required",
          message: "Your role cannot use this route.",
          required: permission,
        });
        return;
      }
    }

    if (method === "GET" && url.pathname === "/auth/session") {
      response.setHeader("cache-control", "no-store");
      if (iam) {
        sendJson(response, 200, {
          configured: true,
          mode: "iam",
          authenticated: false,
          user: null,
          csrfToken: null,
          expiresAt: null,
        });
        return;
      }
      sendJson(response, 200, {
        configured: isOidcConfigured({ issuer: config.oidcIssuer, clientId: config.oidcClientId }),
        authenticated: session !== null,
        user: session
          ? {
              subject: session.user.subject,
              email: session.user.email,
              name: session.user.name,
              roles: session.user.roles,
            }
          : null,
        csrfToken: session ? session.csrfToken : null,
        expiresAt: session ? new Date(session.expiresAt).toISOString() : null,
      });
      return;
    }

    if (method === "GET" && url.pathname === "/auth/login") {
      const { authorizationUrl, state } = await auth.startLogin();
      response.writeHead(302, {
        location: authorizationUrl,
        "set-cookie": [auth.stateCookie(state)],
      });
      response.end();
      return;
    }

    if (method === "GET" && url.pathname === "/auth/callback") {
      const state = url.searchParams.get("state") ?? "";
      const code = url.searchParams.get("code") ?? "";
      const providerError = url.searchParams.get("error") ?? "";
      const stateCookie = parseCookies(request.headers.cookie)[stateCookieName] ?? "";

      if (providerError !== "" && state !== "" && stateCookie === state) {
        auth.cancelLogin(state);
        sendJsonWithCookies(
          response,
          400,
          { error: "invalid_auth", message: "The identity provider did not approve the login." },
          [auth.clearStateCookie()],
        );
        return;
      }

      if (state === "" || code === "" || stateCookie === "" || stateCookie !== state) {
        sendJsonWithCookies(
          response,
          400,
          {
            error: "invalid_auth",
            message: "The login state is missing, unknown, or expired. Start the login again.",
          },
          [auth.clearStateCookie()],
        );
        return;
      }

      try {
        const session = await auth.completeLogin({ code, state });
        response.writeHead(302, {
          location: `${config.dashboardUrl}/`,
          "set-cookie": [auth.clearStateCookie(), auth.sessionCookie(session)],
        });
        response.end();
      } catch (error: unknown) {
        const oidcError =
          error instanceof OidcError ? error : new OidcError("auth_failed", "The login could not be completed.");
        sendJsonWithCookies(
          response,
          authErrorStatus(oidcError),
          { error: oidcError.code, message: oidcError.message },
          [auth.clearStateCookie()],
        );
      }
      return;
    }

    if (method === "POST" && url.pathname === "/auth/logout") {
      auth.logout(request.headers.cookie);
      sendJsonWithCookies(response, 200, { authenticated: false }, [auth.clearSessionCookie()]);
      return;
    }

    if (method === "GET" && url.pathname === "/settings") {
      sendJson(response, 200, describeFactorySettings(config));
      return;
    }

    if (method === "GET" && url.pathname === "/agents") {
      sendJson(response, 200, { agents: listRegisteredAgents() });
      return;
    }

    if (method === "GET" && url.pathname === "/agents/performance") {
      sendJson(response, 200, {
        agents: listAgentPerformance(projects, iamActor ? { projectIds: iamOrgProjectIds() } : {}),
      });
      return;
    }

    const agentPerformanceMatch = /^\/agents\/([^/]+)\/performance$/.exec(url.pathname);
    if (method === "GET" && agentPerformanceMatch?.[1]) {
      const performance = getAgentPerformance(
        projects,
        decodeURIComponent(agentPerformanceMatch[1]),
        iamActor ? { projectIds: iamOrgProjectIds() } : {},
      );
      if (!performance) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }
      sendJson(response, 200, performance);
      return;
    }

    if (method === "GET" && url.pathname === "/agents/resources") {
      sendJson(response, 200, {
        agents: listAgentResources(projects, iamActor ? iamOrgProjectIds() : undefined),
      });
      return;
    }

    if (method === "GET" && url.pathname === "/usage") {
      if (iamActor) {
        const scoped = usageSummaryResponse(projects, config, { projectIds: iamOrgProjectIds() });
        const remaining = Math.max(0, config.llmCostBudgetUsd - scoped.estimatedCostUsd);
        sendJson(response, 200, {
          ...scoped,
          budgetReached: scoped.estimatedCostUsd >= config.llmCostBudgetUsd,
          remainingBudgetUsd: Math.round(remaining * 1_000_000_000) / 1_000_000_000,
        });
        return;
      }
      sendJson(response, 200, usageSummaryResponse(projects, config));
      return;
    }

    if (method === "GET" && url.pathname === "/usage/events") {
      sendJson(response, 200, {
        events: projects.listLlmUsage(iamActor ? { projectIds: iamOrgProjectIds() } : {}),
      });
      return;
    }

    const agentUsageMatch = /^\/agents\/([^/]+)\/usage$/.exec(url.pathname);
    if (method === "GET" && agentUsageMatch?.[1]) {
      const agentId = decodeURIComponent(agentUsageMatch[1]);
      if (!findRegisteredAgent(agentId)) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }
      sendJson(response, 200, usageSummaryResponse(projects, config, { agentId }));
      return;
    }

    const agentResourceMatch = /^\/agents\/([^/]+)\/resources$/.exec(url.pathname);
    if (method === "GET" && agentResourceMatch?.[1]) {
      const resource = getAgentResource(
        projects,
        decodeURIComponent(agentResourceMatch[1]),
        iamActor ? iamOrgProjectIds() : undefined,
      );
      if (!resource) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }
      sendJson(response, 200, resource);
      return;
    }

    const agentMatch = /^\/agents\/([^/]+)$/.exec(url.pathname);
    if (method === "GET" && agentMatch?.[1]) {
      const agent = findRegisteredAgent(decodeURIComponent(agentMatch[1]));
      if (!agent) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }
      sendJson(response, 200, agent);
      return;
    }

    const workflowMatch = /^\/projects\/([^/]+)\/tasks\/([^/]+)\/workflow$/.exec(url.pathname);
    if (workflowMatch?.[1] && workflowMatch[2]) {
      const projectId = decodeURIComponent(workflowMatch[1]);
      const taskId = decodeURIComponent(workflowMatch[2]);
      const project = projects.getProject(projectId);
      const task = projects.getTask(taskId);
      if (!project || !task || task.projectId !== projectId) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }

      if (method === "POST") {
        const created = projects.createWorkflow(
          project.id,
          task.id,
          iamActor?.subject ?? session?.user.subject ?? "local",
          currentAudit(),
        );
        if (!created) {
          sendJson(response, 404, { error: "not_found" });
          return;
        }
        sendJson(response, created.created ? 201 : 200, created.workflow);
        return;
      }

      if (method === "GET") {
        const workflow = projects.getWorkflowForTask(task.id);
        if (!workflow || workflow.projectId !== project.id) {
          sendJson(response, 404, { error: "not_found" });
          return;
        }
        sendJson(response, 200, workflow);
        return;
      }
    }

    const workflowDependenciesMatch = /^\/workflows\/([^/]+)\/dependencies$/.exec(url.pathname);
    if (method === "GET" && workflowDependenciesMatch?.[1]) {
      const workflow = projects.getWorkflow(decodeURIComponent(workflowDependenciesMatch[1]));
      if (!workflow) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }
      sendJson(response, 200, {
        workflowId: workflow.id,
        ...dependencyFor(workflow.state),
      });
      return;
    }

    const applyWorkflowTimeout = (workflow: WorkflowRecord): WorkflowRecord => {
      if (workflow.timedOut) {
        return workflow;
      }
      const status = workflowTimeoutStatus(workflow.stageStartedAt, Date.now(), config.workflowTimeoutMs);
      if (!status.timedOut) {
        return workflow;
      }
      return projects.markWorkflowTimedOut(workflow.id, currentAudit()) ?? workflow;
    };

    if (method === "GET" && url.pathname === "/workflows/recovery") {
      const workflows = projects.listWorkflowsNeedingRecovery();
      if (iamActor) {
        const allowedProjects = new Set(iamOrgProjectIds());
        sendJson(response, 200, { workflows: workflows.filter((workflow) => allowedProjects.has(workflow.projectId)) });
        return;
      }
      sendJson(response, 200, { workflows });
      return;
    }

    const workflowRecoveryMatch = /^\/workflows\/([^/]+)\/recovery$/.exec(url.pathname);
    if (method === "GET" && workflowRecoveryMatch?.[1]) {
      const loaded = projects.getWorkflow(decodeURIComponent(workflowRecoveryMatch[1]));
      if (!loaded) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }
      const workflow = applyWorkflowTimeout(loaded);
      const plan = workflowRecoveryPlan(workflow);
      sendJson(response, 200, {
        workflowId: workflow.id,
        state: workflow.state,
        recoverable: plan.recoverable,
        action: plan.action,
        reason: plan.reason,
        retryCount: workflow.retryCount,
        humanInterventionRequired: workflow.humanInterventionRequired,
        timedOut: workflow.timedOut,
      });
      return;
    }

    const workflowRecoverMatch = /^\/workflows\/([^/]+)\/recover$/.exec(url.pathname);
    if (method === "POST" && workflowRecoverMatch?.[1]) {
      const loaded = projects.getWorkflow(decodeURIComponent(workflowRecoverMatch[1]));
      if (!loaded) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }
      applyWorkflowTimeout(loaded);
      const recovered = projects.recoverWorkflow(loaded.id, currentAudit());
      if (!recovered) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }
      if (!recovered.recovered) {
        sendJson(response, 409, {
          error: "recovery_not_available",
          message: "A completed workflow cannot be recovered.",
          workflow: recovered.workflow,
        });
        return;
      }
      sendJson(response, 200, {
        workflowId: recovered.workflow.id,
        recovered: recovered.recovered,
        action: recovered.action,
        reason: recovered.reason,
        workflow: recovered.workflow,
      });
      return;
    }

    const workflowApprovalMatch = /^\/workflows\/([^/]+)\/approval$/.exec(url.pathname);
    if (method === "GET" && workflowApprovalMatch?.[1]) {
      const workflow = projects.getWorkflow(decodeURIComponent(workflowApprovalMatch[1]));
      if (!workflow) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }
      sendJson(response, 200, {
        workflowId: workflow.id,
        state: workflow.state,
        approvalStatus: workflow.approvalStatus,
        approvalRequired: approvalBlocksAdvance(workflow.state, workflow.approvalStatus),
        submittedBy: workflow.submittedBy,
      });
      return;
    }

    const workflowDecisionMatch = /^\/workflows\/([^/]+)\/(approve|reject)$/.exec(url.pathname);
    if (method === "POST" && workflowDecisionMatch?.[1] && workflowDecisionMatch[2]) {
      const loaded = projects.getWorkflow(decodeURIComponent(workflowDecisionMatch[1]));
      if (!loaded) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }
      const current = applyWorkflowTimeout(loaded);
      if (current.timedOut) {
        sendJson(response, 409, {
          error: "workflow_timed_out",
          message: "The workflow stage timed out. Human intervention is required.",
          workflow: current,
        });
        return;
      }
      const parsedReason = parseApprovalReason(await readOptionalJsonBody(request).catch(() => undefined));
      if (!parsedReason.ok) {
        sendJson(response, 400, { error: "invalid_approval_reason", message: parsedReason.message });
        return;
      }
      const decision = workflowDecisionMatch[2] === "approve" ? "approved" : "rejected";
      const approverSubject = iamActor?.subject ?? session?.user.subject ?? null;
      if (
        decision === "approved" &&
        config.approvalSeparationOfDuties &&
        approverSubject !== null &&
        current.state === "HUMAN_APPROVAL" &&
        current.submittedBy !== "" &&
        current.submittedBy !== "local" &&
        current.submittedBy === approverSubject
      ) {
        sendJson(response, 403, {
          error: "separation_of_duties",
          message: "The user who submitted the workflow cannot approve it.",
        });
        return;
      }
      const recorded = projects.recordWorkflowApproval(current.id, decision, {
        ...currentAudit(),
        reason: parsedReason.reason,
      });
      if (!recorded) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }
      if (!recorded.allowed) {
        sendJson(response, 409, {
          error: "approval_not_pending",
          message: "Approval can be recorded only while the workflow is waiting at HUMAN_APPROVAL.",
          workflow: recorded.workflow,
        });
        return;
      }
      sendJson(response, 200, recorded.workflow);
      return;
    }

    const workflowHistoryMatch = /^\/workflows\/([^/]+)\/history$/.exec(url.pathname);
    if (method === "GET" && workflowHistoryMatch?.[1]) {
      const workflow = projects.getWorkflow(decodeURIComponent(workflowHistoryMatch[1]));
      if (!workflow) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }
      sendJson(response, 200, {
        workflowId: workflow.id,
        events: projects.listWorkflowHistory(workflow.id),
      });
      return;
    }

    const workflowTimeoutMatch = /^\/workflows\/([^/]+)\/timeout$/.exec(url.pathname);
    if (method === "GET" && workflowTimeoutMatch?.[1]) {
      const workflow = projects.getWorkflow(decodeURIComponent(workflowTimeoutMatch[1]));
      if (!workflow) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }
      const current = applyWorkflowTimeout(workflow);
      const status = workflowTimeoutStatus(current.stageStartedAt, Date.now(), config.workflowTimeoutMs);
      sendJson(response, 200, {
        workflowId: current.id,
        state: current.state,
        stageStartedAt: current.stageStartedAt,
        timedOut: current.timedOut,
        humanInterventionRequired: current.humanInterventionRequired,
        elapsedMs: status.elapsedMs,
        timeoutMs: config.workflowTimeoutMs,
      });
      return;
    }

    const workflowAdvanceMatch = /^\/workflows\/([^/]+)\/advance$/.exec(url.pathname);
    if (method === "POST" && workflowAdvanceMatch?.[1]) {
      const loaded = projects.getWorkflow(decodeURIComponent(workflowAdvanceMatch[1]));
      if (!loaded) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }
      const workflow = applyWorkflowTimeout(loaded);
      if (workflow.timedOut) {
        sendJson(response, 409, {
          error: "workflow_timed_out",
          message: "The workflow stage timed out. Human intervention is required.",
          workflow,
        });
        return;
      }

      const rawBody = await readJsonBody(request).catch(() => undefined);
      if (approvalBlocksAdvance(workflow.state, workflow.approvalStatus)) {
        sendJson(response, 409, {
          error: "approval_required",
          message: "Human approval is required before the workflow can continue.",
          workflow,
        });
        return;
      }

      const target = parseAdvanceTarget(workflow.state, rawBody ?? {});
      if (target === "invalid") {
        sendJson(response, 400, { error: "invalid_state", message: "Workflow state is not valid." });
        return;
      }
      if (target === "blocked") {
        sendJson(response, 409, {
          error: "dependency_not_met",
          message: "The workflow can advance only to the next state.",
          ...dependencyFor(workflow.state),
        });
        return;
      }

      const updated = projects.updateWorkflowState(workflow.id, target, currentAudit());
      sendJson(response, 200, updated);
      return;
    }

    const workflowRetryMatch = /^\/workflows\/([^/]+)\/retry$/.exec(url.pathname);
    if (method === "POST" && workflowRetryMatch?.[1]) {
      const loaded = projects.getWorkflow(decodeURIComponent(workflowRetryMatch[1]));
      if (!loaded) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }
      const current = applyWorkflowTimeout(loaded);
      if (current.timedOut) {
        sendJson(response, 409, {
          error: "workflow_timed_out",
          message: "The workflow stage timed out. Human intervention is required.",
          workflow: current,
        });
        return;
      }
      const recorded = projects.recordWorkflowRetry(decodeURIComponent(workflowRetryMatch[1]), currentAudit());
      if (!recorded) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }
      if (!recorded.allowed) {
        sendJson(response, 409, {
          error: "retry_limit_reached",
          message: "The workflow retry limit is reached. Human intervention is required.",
          workflow: recorded.workflow,
        });
        return;
      }
      sendJson(response, 200, recorded.workflow);
      return;
    }

    if (method === "GET" && url.pathname === "/workflows/queue") {
      const items = projects.listWorkflowQueue();
      if (iamActor) {
        const allowedProjects = new Set(iamOrgProjectIds());
        sendJson(response, 200, { items: items.filter((item) => allowedProjects.has(item.projectId)) });
        return;
      }
      sendJson(response, 200, { items });
      return;
    }

    if (method === "POST" && url.pathname === "/workflows/queue") {
      const workflowIds = parseQueueWorkflowIds(await readJsonBody(request));
      if (!workflowIds) {
        sendJson(response, 400, {
          error: "invalid_workflow_queue",
          message: "workflowId or a non-empty list of unique workflowIds is required.",
        });
        return;
      }

      for (const workflowId of workflowIds) {
        if (!projects.getWorkflow(workflowId)) {
          sendJson(response, 404, { error: "not_found" });
          return;
        }
      }
      const active = projects.listWorkflowQueue().some(
        (item) => workflowIds.includes(item.workflowId) && (item.status === "queued" || item.status === "running"),
      );
      if (active) {
        sendJson(response, 409, {
          error: "queue_item_active",
          message: "The workflow is already queued or running.",
        });
        return;
      }

      const items = [];
      for (const workflowId of workflowIds) {
        const queued = projects.enqueueWorkflow(workflowId);
        if (queued === "missing") {
          sendJson(response, 404, { error: "not_found" });
          return;
        }
        if (queued === "active") {
          sendJson(response, 409, {
            error: "queue_item_active",
            message: "The workflow is already queued or running.",
          });
          return;
        }
        items.push(queued);
      }
      sendJson(response, 201, { items });
      return;
    }

    if (method === "POST" && url.pathname === "/workflows/queue/process") {
      if (iamActor) {
        sendJson(response, 403, {
          error: "workflow_queue_processing_unavailable",
          message: "Queue processing is a platform worker operation. In IAM mode, run a workflow with POST /workflows/:id/execute.",
        });
        return;
      }
      const body = await readOptionalJsonBody(request);
      const processed = await processWorkflowQueue(projects, config, parseQueueProcessAll(body));
      if (processed.blocked === "processing") {
        sendJson(response, 409, {
          error: "queue_processing",
          message: "The execution queue is already processing.",
        });
        return;
      }
      if (processed.blocked === "limit_reached") {
        sendJson(response, 409, {
          error: "concurrency_limit_reached",
          message: "The concurrent workflow limit is reached.",
          processed: processed.processed,
        });
        return;
      }
      if (processed.blocked === "execution_in_progress") {
        sendJson(response, 409, {
          error: "execution_in_progress",
          message: "A workflow is already executing.",
          processed: processed.processed,
        });
        return;
      }
      const failed = processed.processed.some((item) => item.status === "failed");
      sendJson(response, failed ? 502 : 200, {
        processed: processed.processed,
        items: projects.listWorkflowQueue(),
      });
      return;
    }

    const workflowQueueItemMatch = /^\/workflows\/queue\/([^/]+)$/.exec(url.pathname);
    if (method === "GET" && workflowQueueItemMatch?.[1] && workflowQueueItemMatch[1] !== "process") {
      const item = projects.getWorkflowQueueItem(decodeURIComponent(workflowQueueItemMatch[1]));
      if (!item) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }
      sendJson(response, 200, item);
      return;
    }

    if (method === "GET" && url.pathname === "/workflows/concurrency") {
      sendJson(response, 200, concurrencyStatus(config.maxConcurrentWorkflows));
      return;
    }

    if (method === "GET" && url.pathname === "/workflows/executions") {
      const workflowIds = listRunningWorkflows();
      if (iamActor) {
        const allowedProjects = new Set(iamOrgProjectIds());
        sendJson(response, 200, {
          workflowIds: workflowIds.filter((workflowId) => {
            const workflow = projects.getWorkflow(workflowId);
            return workflow !== undefined && allowedProjects.has(workflow.projectId);
          }),
        });
        return;
      }
      sendJson(response, 200, { workflowIds });
      return;
    }

    if (method === "POST" && url.pathname === "/workflows/execute") {
      const workflowIds = parseWorkflowIds(await readJsonBody(request));
      if (!workflowIds) {
        sendJson(response, 400, {
          error: "invalid_workflow_execution",
          message: "workflowIds must be a non-empty list of unique workflow ids.",
        });
        return;
      }

      const ready = [];
      for (const workflowId of workflowIds) {
        const loaded = projects.getWorkflow(workflowId);
        if (!loaded) {
          sendJson(response, 404, { error: "not_found" });
          return;
        }
        const current = applyWorkflowTimeout(loaded);
        if (current.timedOut) {
          sendJson(response, 409, {
            error: "workflow_timed_out",
            message: "The workflow stage timed out. Human intervention is required.",
            workflow: current,
          });
          return;
        }
        ready.push(current);
      }

      const parallelBlock = workflowExecutionBlock(workflowIds, config.maxConcurrentWorkflows);
      if (parallelBlock === "limit_reached") {
        sendJson(response, 409, {
          error: "concurrency_limit_reached",
          message: "The concurrent workflow limit is reached.",
        });
        return;
      }
      if (parallelBlock === "already_running" || !beginWorkflowExecution(workflowIds, config.maxConcurrentWorkflows)) {
        sendJson(response, 409, {
          error: "execution_in_progress",
          message: "A workflow is already executing.",
        });
        return;
      }

      try {
        const results = await Promise.all(ready.map((workflow) => executeWorkflow(projects, config, workflow.id)));
        const executions = results.map((result, index) => ({
          workflowId: workflowIds[index],
          result: result ?? null,
        }));
        const failed = executions.some((item) => !item.result || item.result.status === "failed");
        sendJson(response, failed ? 502 : 200, { executions });
      } finally {
        endWorkflowExecution(workflowIds);
      }
      return;
    }

    const workflowExecuteMatch = /^\/workflows\/([^/]+)\/execute$/.exec(url.pathname);
    if (method === "POST" && workflowExecuteMatch?.[1]) {
      const loaded = projects.getWorkflow(decodeURIComponent(workflowExecuteMatch[1]));
      if (!loaded) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }
      const current = applyWorkflowTimeout(loaded);
      if (current.timedOut) {
        sendJson(response, 409, {
          error: "workflow_timed_out",
          message: "The workflow stage timed out. Human intervention is required.",
          workflow: current,
        });
        return;
      }
      const singleBlock = workflowExecutionBlock([current.id], config.maxConcurrentWorkflows);
      if (singleBlock === "limit_reached") {
        sendJson(response, 409, {
          error: "concurrency_limit_reached",
          message: "The concurrent workflow limit is reached.",
          workflow: current,
        });
        return;
      }
      if (singleBlock === "already_running" || !beginWorkflowExecution([current.id], config.maxConcurrentWorkflows)) {
        sendJson(response, 409, {
          error: "execution_in_progress",
          message: "The workflow is already executing.",
          workflow: current,
        });
        return;
      }
      try {
        const executed = await executeWorkflow(projects, config, current.id);
        if (!executed) {
          sendJson(response, 404, { error: "not_found" });
          return;
        }
        sendJson(response, executed.status === "failed" ? 502 : 200, executed);
      } finally {
        endWorkflowExecution([current.id]);
      }
      return;
    }

    const workflowByIdMatch = /^\/workflows\/([^/]+)$/.exec(url.pathname);
    if (method === "GET" && workflowByIdMatch?.[1]) {
      const workflow = projects.getWorkflow(decodeURIComponent(workflowByIdMatch[1]));
      if (!workflow) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }
      sendJson(response, 200, workflow);
      return;
    }

    if (method === "GET" && url.pathname === "/llm/status") {
      sendJson(response, 200, describeLlmStatus(config));
      return;
    }

    if (method === "POST" && url.pathname === "/llm/complete") {
      const completionRequest = parseCompletionRequest(await readJsonBody(request));
      const provider = createMonitoredLlmProvider(config, projects);
      const completion = await provider.complete(completionRequest);
      sendJson(response, 200, completion);
      return;
    }

    if (method === "GET" && url.pathname === "/workspaces") {
      const workspaces = listAllWorkspaces(config.workspaceRoot);
      if (iamActor) {
        const allowedProjects = new Set(iamOrgProjectIds());
        sendJson(response, 200, { workspaces: workspaces.filter((workspace) => allowedProjects.has(workspace.projectId)) });
        return;
      }
      sendJson(response, 200, { workspaces });
      return;
    }

    if (method === "GET" && url.pathname === "/projects") {
      sendJson(response, 200, {
        projects: iamActor ? projects.listProjects(iamActor.organizationId) : projects.listProjects(),
      });
      return;
    }

    const projectPerformanceMatch = /^\/projects\/([^/]+)\/performance$/.exec(url.pathname);
    if (method === "GET" && projectPerformanceMatch?.[1]) {
      const project = projects.getProject(decodeURIComponent(projectPerformanceMatch[1]));
      if (!project) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }
      sendJson(response, 200, { projectId: project.id, agents: listAgentPerformance(projects, { projectId: project.id }) });
      return;
    }

    const taskPerformanceMatch = /^\/projects\/([^/]+)\/tasks\/([^/]+)\/performance$/.exec(url.pathname);
    if (method === "GET" && taskPerformanceMatch?.[1] && taskPerformanceMatch[2]) {
      const projectId = decodeURIComponent(taskPerformanceMatch[1]);
      const taskId = decodeURIComponent(taskPerformanceMatch[2]);
      const project = projects.getProject(projectId);
      const task = projects.getTask(taskId);
      if (!project || !task || task.projectId !== projectId) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }
      sendJson(response, 200, {
        projectId: project.id,
        taskId: task.id,
        agents: listAgentPerformance(projects, { projectId: project.id, taskId: task.id }),
      });
      return;
    }

    const projectUsageMatch = /^\/projects\/([^/]+)\/usage$/.exec(url.pathname);
    if (method === "GET" && projectUsageMatch?.[1]) {
      const project = projects.getProject(decodeURIComponent(projectUsageMatch[1]));
      if (!project) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }
      sendJson(response, 200, usageSummaryResponse(projects, config, { projectId: project.id }));
      return;
    }

    const taskUsageMatch = /^\/projects\/([^/]+)\/tasks\/([^/]+)\/usage$/.exec(url.pathname);
    if (method === "GET" && taskUsageMatch?.[1] && taskUsageMatch[2]) {
      const projectId = decodeURIComponent(taskUsageMatch[1]);
      const taskId = decodeURIComponent(taskUsageMatch[2]);
      const project = projects.getProject(projectId);
      const task = projects.getTask(taskId);
      if (!project || !task || task.projectId !== projectId) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }
      sendJson(response, 200, usageSummaryResponse(projects, config, { projectId: project.id, taskId: task.id }));
      return;
    }

    const projectWorkspacesMatch = /^\/projects\/([^/]+)\/workspaces$/.exec(url.pathname);
    if (method === "GET" && projectWorkspacesMatch?.[1]) {
      const projectId = decodeURIComponent(projectWorkspacesMatch[1]);
      const project = projects.getProject(projectId);
      if (!project) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }
      sendJson(response, 200, { workspaces: listProjectWorkspaces(config.workspaceRoot, project.id) });
      return;
    }

    if (method === "POST" && url.pathname === "/projects") {
      const input = parseCreateProject(await readJsonBody(request));
      const iamProjectHeader = request.headers["x-iam-project-id"];
      const iamProjectRaw = (Array.isArray(iamProjectHeader) ? iamProjectHeader[0] : iamProjectHeader) ?? "";
      const iamProjectId = /^[A-Za-z0-9._:-]{1,128}$/.test(iamProjectRaw) ? iamProjectRaw : null;
      const project = iamActor
        ? projects.createProject(input, {
            organizationId: iamActor.organizationId,
            workspaceId: iamActor.workspaceId,
            iamProjectId,
          })
        : projects.createProject(input);
      if (iamActor) {
        projects.recordAuditEvent({
          organizationId: iamActor.organizationId,
          actorSubject: iamActor.subject,
          actorEmail: iamActor.email,
          actorType: iamActor.subjectType,
          action: "project.created",
          targetType: "project",
          targetId: project.id,
          outcome: "succeeded",
          permission: "projects:manage",
          projectId: project.id,
          requestId,
          sourceIp: sourceIpFor(request),
          detail: { name: project.name, workspaceId: project.workspaceId },
        });
      }
      sendJson(response, 201, project);
      return;
    }

    const requirementMatch = /^\/projects\/([^/]+)\/requirements$/.exec(url.pathname);
    if (method === "POST" && requirementMatch?.[1]) {
      const projectId = decodeURIComponent(requirementMatch[1]);
      const project = projects.getProject(projectId);
      if (!project) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }

      const input = parseSubmitRequirement(await readJsonBody(request));
      const task = projects.createTask(projectId, {
        title: taskTitleFromRequirement(input.requirement),
        description: input.requirement,
      });
      if (!task) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }

      const result = await withAgentResource(projects, "architect", project.id, task.id, () =>
        runArchitectAgent(createMonitoredLlmProvider(config, projects), {
          projectId: project.id,
          projectName: project.name,
          projectDescription: project.description,
          taskId: task.id,
          taskTitle: task.title,
          taskDescription: task.description,
        }),
      );
      const stored = saveProjectRun(iamActor, project, task, result);
      if (result.status === "succeeded") {
        writeWorkspaceFiles(config.workspaceRoot, project.id, task.id, result.outputArtifacts);
      }
      sendJson(response, result.status === "succeeded" ? 201 : 502, {
        project,
        task,
        run: stored,
      });
      return;
    }

    const projectTasksMatch = /^\/projects\/([^/]+)\/tasks$/.exec(url.pathname);
    if (projectTasksMatch?.[1]) {
      const projectId = decodeURIComponent(projectTasksMatch[1]);
      const project = projects.getProject(projectId);
      if (!project) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }

      if (method === "GET") {
        sendJson(response, 200, { tasks: projects.listTasks(projectId) });
        return;
      }

      if (method === "POST") {
        const input = parseCreateTask(await readJsonBody(request));
        const task = projects.createTask(projectId, input);
        if (!task) {
          sendJson(response, 404, { error: "not_found" });
          return;
        }
        sendJson(response, 201, task);
        return;
      }
    }

    const architectMatch = /^\/projects\/([^/]+)\/tasks\/([^/]+)\/architect$/.exec(url.pathname);
    if (architectMatch?.[1] && architectMatch[2]) {
      const projectId = decodeURIComponent(architectMatch[1]);
      const taskId = decodeURIComponent(architectMatch[2]);
      const project = projects.getProject(projectId);
      const task = projects.getTask(taskId);
      if (!project || !task || task.projectId !== projectId) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }

      if (method === "GET") {
        sendJson(response, 200, { runs: projects.listAgentRuns(taskId) });
        return;
      }

      if (method === "POST") {
        const result = await withAgentResource(projects, "architect", project.id, task.id, () =>
          runArchitectAgent(createMonitoredLlmProvider(config, projects), {
            projectId: project.id,
            projectName: project.name,
            projectDescription: project.description,
            taskId: task.id,
            taskTitle: task.title,
            taskDescription: task.description,
          }),
        );
        const stored = saveProjectRun(iamActor, project, task, result);
        if (result.status === "succeeded") {
          writeWorkspaceFiles(config.workspaceRoot, project.id, task.id, result.outputArtifacts);
        }
        sendJson(response, result.status === "succeeded" ? 200 : 502, stored);
        return;
      }
    }

    const developerMatch = /^\/projects\/([^/]+)\/tasks\/([^/]+)\/developer$/.exec(url.pathname);
    if (method === "POST" && developerMatch?.[1] && developerMatch[2]) {
      const projectId = decodeURIComponent(developerMatch[1]);
      const taskId = decodeURIComponent(developerMatch[2]);
      const project = projects.getProject(projectId);
      const task = projects.getTask(taskId);
      if (!project || !task || task.projectId !== projectId) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }

      const architectureRun = [...projects.listAgentRuns(taskId)]
        .reverse()
        .find((run) => run.agentId === "architect" && run.status === "succeeded" && run.result.architecture);
      if (!architectureRun?.result.architecture) {
        sendJson(response, 409, {
          error: "architecture_required",
          message: "A successful Architect Agent run is required.",
        });
        return;
      }

      const architectureMarkdown =
        architectureRun.result.outputArtifacts.find((artifact) => artifact.name === "architecture.md")?.content ??
        architectureRun.result.architecture.architecture;
      const architecture = architectureRun.result.architecture;
      const architectureRunId = architectureRun.id;
      const result = await withAgentResource(projects, "developer", project.id, task.id, () =>
        runDeveloperAgent(createMonitoredLlmProvider(config, projects), {
          projectId: project.id,
          taskId: task.id,
          taskTitle: task.title,
          taskDescription: task.description,
          architectureRunId,
          architecture,
          architectureMarkdown,
        }),
      );
      const stored = saveProjectRun(iamActor, project, task, result);
      if (result.status !== "succeeded") {
        sendJson(response, 502, stored);
        return;
      }

      const workspacePath = writeWorkspaceFiles(
        config.workspaceRoot,
        project.id,
        task.id,
        result.files ?? result.outputArtifacts,
      );
      const git = commitWorkspaceFiles(workspacePath, `Generate application source for task ${task.id}`);
      sendJson(response, 200, { ...stored, workspacePath, git });
      return;
    }

    const dockerLogsMatch = /^\/projects\/([^/]+)\/tasks\/([^/]+)\/docker\/logs$/.exec(url.pathname);
    if (dockerLogsMatch?.[1] && dockerLogsMatch[2]) {
      const projectId = decodeURIComponent(dockerLogsMatch[1]);
      const taskId = decodeURIComponent(dockerLogsMatch[2]);
      const project = projects.getProject(projectId);
      const task = projects.getTask(taskId);
      if (!project || !task || task.projectId !== projectId) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }

      if (method === "GET") {
        sendJson(response, 200, {
          runs: projects.listAgentRuns(taskId).filter((run) => run.agentId === "docker-logs"),
        });
        return;
      }

      if (method === "POST") {
        const startRun = [...projects.listAgentRuns(taskId)]
          .reverse()
          .find((run) => run.agentId === "docker-start" && run.status === "succeeded" && run.result.dockerStart);
        if (!startRun?.result.dockerStart) {
          sendJson(response, 409, {
            error: "container_required",
            message: "A started generated application container is required.",
          });
          return;
        }

        const started = Date.now();
        try {
          const captured = await captureContainerLogs(task.id, startRun.result.dockerStart.imageTag);
          const stored = saveProjectRun(iamActor, project, task, {
            taskId: task.id,
            agentId: "docker-logs",
            status: captured.startupFound ? "succeeded" : "failed",
            inputReferences: [
              `project:${project.id}`,
              `task:${task.id}`,
              `container:${captured.containerName}`,
              `image:${captured.imageTag}`,
            ],
            outputArtifacts: [
              { name: "docker-logs.json", content: JSON.stringify(captured, null, 2) },
              { name: "docker-logs.log", content: captured.logs },
            ],
            architecture: null,
            dockerLogs: captured,
            errors: captured.startupFound ? [] : ["Generated application container logs did not include the startup message."],
            durationMs: Date.now() - started,
            modelUsage: null,
          });
          sendJson(response, captured.startupFound ? 200 : 502, stored);
        } catch (error: unknown) {
          const message = error instanceof Error ? error.message : "Docker log capture failed.";
          const missingContainer = message.includes("container is missing");
          sendJson(response, missingContainer ? 409 : 502, {
            error: missingContainer ? "container_required" : "docker_logs_failed",
            message,
          });
        }
        return;
      }
    }

    const dockerHealthMatch = /^\/projects\/([^/]+)\/tasks\/([^/]+)\/docker\/health$/.exec(url.pathname);
    if (dockerHealthMatch?.[1] && dockerHealthMatch[2]) {
      const projectId = decodeURIComponent(dockerHealthMatch[1]);
      const taskId = decodeURIComponent(dockerHealthMatch[2]);
      const project = projects.getProject(projectId);
      const task = projects.getTask(taskId);
      if (!project || !task || task.projectId !== projectId) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }

      if (method === "GET") {
        sendJson(response, 200, {
          runs: projects.listAgentRuns(taskId).filter((run) => run.agentId === "docker-health"),
        });
        return;
      }

      if (method === "POST") {
        const startRun = [...projects.listAgentRuns(taskId)]
          .reverse()
          .find((run) => run.agentId === "docker-start" && run.status === "succeeded" && run.result.dockerStart);
        if (!startRun?.result.dockerStart) {
          sendJson(response, 409, {
            error: "container_required",
            message: "A running generated application container is required.",
          });
          return;
        }

        const started = Date.now();
        try {
          const health = await verifyContainerHealth(task.id, startRun.result.dockerStart.hostPort);
          const stored = saveProjectRun(iamActor, project, task, {
            taskId: task.id,
            agentId: "docker-health",
            status: health.healthy ? "succeeded" : "failed",
            inputReferences: [
              `project:${project.id}`,
              `task:${task.id}`,
              `container:${health.containerName}`,
            ],
            outputArtifacts: [{ name: "docker-health.json", content: JSON.stringify(health, null, 2) }],
            architecture: null,
            dockerHealth: health,
            errors: health.healthy ? [] : ["Generated application container health check failed."],
            durationMs: Date.now() - started,
            modelUsage: null,
          });
          sendJson(response, health.healthy ? 200 : 502, stored);
        } catch (error: unknown) {
          const message = error instanceof Error ? error.message : "Docker health check failed.";
          const missingContainer = message.includes("container is missing");
          sendJson(response, missingContainer ? 409 : 502, {
            error: missingContainer ? "container_required" : "docker_health_failed",
            message,
          });
        }
        return;
      }
    }

    const dockerComposeStartMatch = /^\/projects\/([^/]+)\/tasks\/([^/]+)\/docker\/compose\/start$/.exec(url.pathname);
    if (dockerComposeStartMatch?.[1] && dockerComposeStartMatch[2]) {
      const projectId = decodeURIComponent(dockerComposeStartMatch[1]);
      const taskId = decodeURIComponent(dockerComposeStartMatch[2]);
      const project = projects.getProject(projectId);
      const task = projects.getTask(taskId);
      if (!project || !task || task.projectId !== projectId) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }

      if (method === "GET") {
        sendJson(response, 200, {
          runs: projects.listAgentRuns(taskId).filter((run) => run.agentId === "docker-compose-start"),
        });
        return;
      }

      if (method === "POST") {
        const workspacePath = workspacePathFor(config.workspaceRoot, project.id, task.id);
        if (!existsSync(workspacePath)) {
          sendJson(response, 404, { error: "not_found" });
          return;
        }
        if (!existsSync(join(workspacePath, "docker-compose.yml"))) {
          sendJson(response, 409, {
            error: "compose_required",
            message: "A generated docker-compose.yml is required.",
          });
          return;
        }

        const started = Date.now();
        try {
          const startedCompose = await withGeneratedAppPort(config.generatedAppPort, (port) =>
            withAgentResource(projects, "devops", project.id, task.id, () =>
              startWorkspaceCompose(workspacePath, task.id, port),
            ),
          );
          const succeeded = startedCompose.running && startedCompose.greetingFound && startedCompose.statusCode === 200;
          const stored = saveProjectRun(iamActor, project, task, {
            taskId: task.id,
            agentId: "docker-compose-start",
            status: succeeded ? "succeeded" : "failed",
            inputReferences: [`project:${project.id}`, `task:${task.id}`, `compose:${startedCompose.projectName}`],
            outputArtifacts: [{ name: "docker-compose-start.json", content: JSON.stringify(startedCompose, null, 2) }],
            architecture: null,
            dockerComposeStart: startedCompose,
            errors: succeeded ? [] : ["Generated application did not start with Docker Compose."],
            durationMs: Date.now() - started,
            modelUsage: null,
          });
          sendJson(response, succeeded ? 200 : 502, stored);
        } catch (error: unknown) {
          const message = error instanceof Error ? error.message : "Docker Compose start failed.";
          const missingCompose = message.includes("missing docker-compose.yml");
          const missingDockerfile = message.includes("missing Dockerfile");
          sendJson(response, missingCompose || missingDockerfile ? 409 : 502, {
            error: missingCompose ? "compose_required" : missingDockerfile ? "dockerfile_required" : "docker_compose_start_failed",
            message,
          });
        }
        return;
      }
    }

    const dockerStartMatch = /^\/projects\/([^/]+)\/tasks\/([^/]+)\/docker\/start$/.exec(url.pathname);
    if (dockerStartMatch?.[1] && dockerStartMatch[2]) {
      const projectId = decodeURIComponent(dockerStartMatch[1]);
      const taskId = decodeURIComponent(dockerStartMatch[2]);
      const project = projects.getProject(projectId);
      const task = projects.getTask(taskId);
      if (!project || !task || task.projectId !== projectId) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }

      if (method === "GET") {
        sendJson(response, 200, {
          runs: projects.listAgentRuns(taskId).filter((run) => run.agentId === "docker-start"),
        });
        return;
      }

      if (method === "POST") {
        const buildRun = [...projects.listAgentRuns(taskId)]
          .reverse()
          .find((run) => run.agentId === "docker-build" && run.status === "succeeded" && run.result.dockerBuild);
        if (!buildRun?.result.dockerBuild) {
          sendJson(response, 409, {
            error: "image_required",
            message: "A successful Docker image build is required.",
          });
          return;
        }

        const started = Date.now();
        try {
          await removeWorkspaceContainer(containerNameFor(task.id));
          const startedContainer = await withGeneratedAppPort(config.generatedAppPort, (port) =>
            startWorkspaceContainer(task.id, port),
          );
          const stored = saveProjectRun(iamActor, project, task, {
            taskId: task.id,
            agentId: "docker-start",
            status: startedContainer.running ? "succeeded" : "failed",
            inputReferences: [`project:${project.id}`, `task:${task.id}`, `image:${startedContainer.imageTag}`],
            outputArtifacts: [
              { name: "docker-start.json", content: JSON.stringify(startedContainer, null, 2) },
            ],
            architecture: null,
            dockerStart: startedContainer,
            errors: startedContainer.running ? [] : ["Generated application container is not running."],
            durationMs: Date.now() - started,
            modelUsage: null,
          });
          sendJson(response, startedContainer.running ? 200 : 502, stored);
        } catch (error: unknown) {
          const message = error instanceof Error ? error.message : "Docker start failed.";
          const missingImage = message.includes("image is missing");
          sendJson(response, missingImage ? 409 : 502, {
            error: missingImage ? "image_required" : "docker_start_failed",
            message,
          });
        }
        return;
      }
    }

    const taskDeploymentHistoryMatch = /^\/projects\/([^/]+)\/tasks\/([^/]+)\/deploy\/history$/.exec(url.pathname);
    if (method === "GET" && taskDeploymentHistoryMatch?.[1] && taskDeploymentHistoryMatch[2]) {
      const projectId = decodeURIComponent(taskDeploymentHistoryMatch[1]);
      const taskId = decodeURIComponent(taskDeploymentHistoryMatch[2]);
      const project = projects.getProject(projectId);
      const task = projects.getTask(taskId);
      if (!project || !task || task.projectId !== projectId) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }
      sendJson(response, 200, { events: projects.listTaskDeploymentHistory(taskId) });
      return;
    }

    const projectDeploymentHistoryMatch = /^\/projects\/([^/]+)\/deploy\/history$/.exec(url.pathname);
    if (method === "GET" && projectDeploymentHistoryMatch?.[1]) {
      const projectId = decodeURIComponent(projectDeploymentHistoryMatch[1]);
      const project = projects.getProject(projectId);
      if (!project) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }
      sendJson(response, 200, { events: projects.listProjectDeploymentHistory(projectId) });
      return;
    }

    const stagingVerifyMatch = /^\/projects\/([^/]+)\/tasks\/([^/]+)\/deploy\/staging\/verify$/.exec(url.pathname);
    if (stagingVerifyMatch?.[1] && stagingVerifyMatch[2] && (method === "GET" || method === "POST")) {
      const projectId = decodeURIComponent(stagingVerifyMatch[1]);
      const taskId = decodeURIComponent(stagingVerifyMatch[2]);
      const project = projects.getProject(projectId);
      const task = projects.getTask(taskId);
      if (!project || !task || task.projectId !== projectId) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }
      if (method === "GET") {
        const stored = projects.getTaskDeploymentVerification(taskId);
        if (!stored || stored.projectId !== projectId) {
          sendJson(response, 404, { error: "deployment_verification_not_found" });
          return;
        }
        sendJson(response, 200, stored);
        return;
      }
      const deployment = projects.getTaskStagingDeployment(taskId);
      if (!deployment || deployment.projectId !== projectId) {
        sendJson(response, 409, {
          error: "staging_deployment_required",
          message: "A staging deployment is required before verification.",
        });
        return;
      }
      try {
        const verified = await verifyStagingDeployment(deployment.containerName, deployment.hostPort);
        const stored = projects.saveTaskDeploymentVerification(projectId, taskId, verified, currentAudit());
        sendJson(response, verified.healthy ? 200 : 502, stored);
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "Deployment verification failed.";
        const missingContainer = message.includes("container is missing");
        sendJson(response, missingContainer ? 409 : 502, {
          error: missingContainer ? "container_required" : "deployment_verification_failed",
          message,
        });
      }
      return;
    }

    const stagingDeployMatch = /^\/projects\/([^/]+)\/tasks\/([^/]+)\/deploy\/staging$/.exec(url.pathname);
    if (stagingDeployMatch?.[1] && stagingDeployMatch[2] && (method === "GET" || method === "POST")) {
      const projectId = decodeURIComponent(stagingDeployMatch[1]);
      const taskId = decodeURIComponent(stagingDeployMatch[2]);
      const project = projects.getProject(projectId);
      const task = projects.getTask(taskId);
      if (!project || !task || task.projectId !== projectId) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }
      if (method === "GET") {
        const stored = projects.getTaskStagingDeployment(taskId);
        if (!stored || stored.projectId !== projectId) {
          sendJson(response, 404, { error: "staging_deployment_not_found" });
          return;
        }
        sendJson(response, 200, stored);
        return;
      }
      const workflow = projects.getWorkflowForTask(taskId);
      if (!workflow || workflow.approvalStatus !== "approved") {
        sendJson(response, 409, {
          error: "approval_required",
          message: "Staging deployment requires human approval.",
        });
        return;
      }
      const pushed = projects.getTaskRegistryPush(taskId);
      const buildRun = [...projects.listAgentRuns(taskId)]
        .reverse()
        .find((run) => run.agentId === "docker-build" && run.status === "succeeded" && run.result.dockerBuild);
      const image = pushed?.registryImage ?? buildRun?.result.dockerBuild?.imageTag;
      if (!image) {
        sendJson(response, 409, {
          error: "image_required",
          message: "A successful Docker image build is required.",
        });
        return;
      }
      try {
        const deployed = await startStagingContainer(task.id, config.stagingAppPort, image);
        const stored = projects.saveTaskStagingDeployment(
          projectId,
          taskId,
          {
            workflowId: workflow.id,
            containerName: deployed.containerName,
            containerId: deployed.containerId,
            image: deployed.image,
            hostPort: deployed.hostPort,
            running: deployed.running,
          },
          currentAudit(),
        );
        writeWorkspaceFiles(config.workspaceRoot, project.id, task.id, [
          deploymentReportArtifact({
            status: deployed.running ? "succeeded" : "failed",
            summary: deployed.running
              ? "The approved application was deployed to staging."
              : "The approved application did not start in staging.",
            containerName: deployed.containerName,
            image: deployed.image,
            hostPort: deployed.hostPort,
            running: deployed.running,
          }),
        ]);
        sendJson(response, deployed.running ? 200 : 502, stored);
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "Staging deployment failed.";
        const missingImage = message.includes("image is missing");
        sendJson(response, missingImage ? 409 : 502, {
          error: missingImage ? "image_required" : "staging_deploy_failed",
          message,
        });
      }
      return;
    }

    const dockerPushMatch = /^\/projects\/([^/]+)\/tasks\/([^/]+)\/docker\/push$/.exec(url.pathname);
    if (dockerPushMatch?.[1] && dockerPushMatch[2] && (method === "GET" || method === "POST")) {
      const projectId = decodeURIComponent(dockerPushMatch[1]);
      const taskId = decodeURIComponent(dockerPushMatch[2]);
      const project = projects.getProject(projectId);
      const task = projects.getTask(taskId);
      if (!project || !task || task.projectId !== projectId) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }
      if (method === "GET") {
        const stored = projects.getTaskRegistryPush(taskId);
        if (!stored || stored.projectId !== projectId) {
          sendJson(response, 404, { error: "registry_push_not_found" });
          return;
        }
        sendJson(response, 200, stored);
        return;
      }
      const buildRun = [...projects.listAgentRuns(taskId)]
        .reverse()
        .find((run) => run.agentId === "docker-build" && run.status === "succeeded" && run.result.dockerBuild);
      if (!buildRun?.result.dockerBuild) {
        sendJson(response, 409, {
          error: "image_required",
          message: "A successful Docker image build is required.",
        });
        return;
      }
      if (config.dockerRegistry === "") {
        sendJson(response, 503, {
          error: "registry_unavailable",
          message: "A Docker registry is required.",
        });
        return;
      }
      try {
        const pushed = await pushWorkspaceImage(
          task.id,
          config.dockerRegistry,
          config.dockerRegistryUsername,
          config.dockerRegistryPassword,
        );
        const stored = projects.saveTaskRegistryPush(
          projectId,
          taskId,
          {
            registry: pushed.registry,
            sourceImage: pushed.sourceImage,
            registryImage: pushed.registryImage,
            imageId: pushed.imageId,
            digest: pushed.digest,
          },
          currentAudit(),
        );
        sendJson(response, 200, stored);
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "Docker registry push failed.";
        const missingImage = message.includes("image is missing");
        sendJson(response, missingImage ? 409 : 502, {
          error: missingImage ? "image_required" : "registry_push_failed",
          message,
        });
      }
      return;
    }

    const dockerBuildMatch = /^\/projects\/([^/]+)\/tasks\/([^/]+)\/docker\/build$/.exec(url.pathname);
    if (dockerBuildMatch?.[1] && dockerBuildMatch[2]) {
      const projectId = decodeURIComponent(dockerBuildMatch[1]);
      const taskId = decodeURIComponent(dockerBuildMatch[2]);
      const project = projects.getProject(projectId);
      const task = projects.getTask(taskId);
      if (!project || !task || task.projectId !== projectId) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }

      if (method === "GET") {
        sendJson(response, 200, {
          runs: projects.listAgentRuns(taskId).filter((run) => run.agentId === "docker-build"),
        });
        return;
      }

      if (method === "POST") {
        const workspacePath = workspacePathFor(config.workspaceRoot, project.id, task.id);
        if (!existsSync(workspacePath)) {
          sendJson(response, 404, { error: "not_found" });
          return;
        }
        if (!existsSync(join(workspacePath, "Dockerfile"))) {
          sendJson(response, 409, {
            error: "dockerfile_required",
            message: "A generated Dockerfile is required.",
          });
          return;
        }

        const started = Date.now();
        try {
          const built = await buildWorkspaceImage(workspacePath, task.id);
          const buildReport = dockerBuildReportFromResult(built);
          const stored = saveProjectRun(iamActor, project, task, {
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
            durationMs: Date.now() - started,
            modelUsage: null,
          });
          writeWorkspaceFiles(config.workspaceRoot, project.id, task.id, [buildReport]);
          sendJson(response, 200, stored);
        } catch (error: unknown) {
          const message = error instanceof Error ? error.message : "Docker build failed.";
          const buildReport = dockerBuildFailureReport(message);
          const stored = saveProjectRun(iamActor, project, task, {
            taskId: task.id,
            agentId: "docker-build",
            status: "failed",
            inputReferences: [`project:${project.id}`, `task:${task.id}`],
            outputArtifacts: [{ name: "docker-build.log", content: message }, buildReport],
            architecture: null,
            dockerBuild: null,
            errors: [message],
            durationMs: Date.now() - started,
            modelUsage: null,
          });
          writeWorkspaceFiles(config.workspaceRoot, project.id, task.id, [buildReport]);
          sendJson(response, 502, stored);
        }
        return;
      }
    }

    const devopsMatch = /^\/projects\/([^/]+)\/tasks\/([^/]+)\/devops$/.exec(url.pathname);
    if (devopsMatch?.[1] && devopsMatch[2]) {
      const projectId = decodeURIComponent(devopsMatch[1]);
      const taskId = decodeURIComponent(devopsMatch[2]);
      const project = projects.getProject(projectId);
      const task = projects.getTask(taskId);
      if (!project || !task || task.projectId !== projectId) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }

      if (method === "GET") {
        sendJson(response, 200, {
          runs: projects.listAgentRuns(taskId).filter((run) => run.agentId === "devops"),
        });
        return;
      }

      if (method === "POST") {
        const runs = projects.listAgentRuns(taskId);
        const developerRun = [...runs]
          .reverse()
          .find((run) => run.agentId === "developer" && run.status === "succeeded");
        const files = developerRun?.result.files ?? developerRun?.result.outputArtifacts ?? [];
        if (!developerRun || files.length === 0) {
          sendJson(response, 409, {
            error: "development_required",
            message: "A successful Developer Agent run is required.",
          });
          return;
        }

        const result = await withAgentResource(projects, "devops", project.id, task.id, () =>
          runDevopsAgent(createMonitoredLlmProvider(config, projects), {
            projectId: project.id,
            taskId: task.id,
            taskTitle: task.title,
            taskDescription: task.description,
            developerRunId: developerRun.id,
            architecture: developerRun.result.architecture,
            files,
          }),
        );
        const stored = saveProjectRun(iamActor, project, task, result);
        if (result.status !== "succeeded") {
          sendJson(response, 502, stored);
          return;
        }

        const existingWorkspace = listWorkspaceFiles(config.workspaceRoot, project.id, task.id);
        if (!existingWorkspace) {
          sendJson(response, 404, { error: "not_found" });
          return;
        }

        const workspacePath = writeWorkspaceFiles(
          config.workspaceRoot,
          project.id,
          task.id,
          result.files ?? result.outputArtifacts,
        );
        const git = commitWorkspaceFiles(workspacePath, `Generate Docker files for task ${task.id}`);
        sendJson(response, 200, { ...stored, workspacePath, git });
        return;
      }
    }

    const qaRepairMatch = /^\/projects\/([^/]+)\/tasks\/([^/]+)\/qa\/repair$/.exec(url.pathname);
    if (qaRepairMatch?.[1] && qaRepairMatch[2]) {
      const projectId = decodeURIComponent(qaRepairMatch[1]);
      const taskId = decodeURIComponent(qaRepairMatch[2]);
      const project = projects.getProject(projectId);
      const task = projects.getTask(taskId);
      if (!project || !task || task.projectId !== projectId) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }

      if (method === "GET") {
        sendJson(response, 200, {
          runs: projects.listAgentRuns(taskId).filter((run) => run.agentId === "qa-repair"),
        });
        return;
      }

      if (method === "POST") {
        const initialRuns = projects.listAgentRuns(taskId);
        const qaRun = [...initialRuns]
          .reverse()
          .find((run) => run.agentId === "qa" && run.status === "succeeded" && run.result.testPlan);
        if (!qaRun?.result.testPlan) {
          sendJson(response, 409, {
            error: "test_plan_required",
            message: "A successful QA Agent test plan is required.",
          });
          return;
        }

        const architectureRun = [...initialRuns]
          .reverse()
          .find((run) => run.agentId === "architect" && run.status === "succeeded" && run.result.architecture);
        if (!architectureRun?.result.architecture) {
          sendJson(response, 409, {
            error: "architecture_required",
            message: "A successful Architect Agent run is required.",
          });
          return;
        }

        const workspacePath = workspacePathFor(config.workspaceRoot, project.id, task.id);
        if (!existsSync(workspacePath)) {
          sendJson(response, 404, { error: "not_found" });
          return;
        }

        const alreadyUsed = initialRuns.filter(
          (run) =>
            run.agentId === "developer" &&
            run.result.inputReferences.some((reference) => reference.startsWith("qa-report-run:")),
        ).length;
        const architectureMarkdown =
          architectureRun.result.outputArtifacts.find((artifact) => artifact.name === "architecture.md")?.content ??
          architectureRun.result.architecture.architecture;
        const started = Date.now();
        const testPlan = qaRun.result.testPlan;
        const architecture = architectureRun.result.architecture;

        const cycle = await runControlledRepairCycles({
          alreadyUsed,
          execute: async () => {
            const execution = await withGeneratedAppPort(config.generatedAppPort, (port) =>
              executeQaTestPlan(workspacePath, testPlan, port),
            );
            const executionRun = qaExecutionRun({
              taskId: task.id,
              qaRunId: qaRun.id,
              architecture,
              execution,
              durationMs: 0,
            });
            const executionStored = saveProjectRun(iamActor, project, task, executionRun);
            writeWorkspaceFiles(config.workspaceRoot, project.id, task.id, executionRun.outputArtifacts);
            const report = createQaFailureReport(execution, testPlan);
            const reportRun = qaFailureReportRun({
              taskId: task.id,
              executionRunId: executionStored.id,
              architecture,
              report,
              durationMs: 0,
            });
            saveProjectRun(iamActor, project, task, reportRun);
            writeWorkspaceFiles(config.workspaceRoot, project.id, task.id, reportRun.outputArtifacts);
            return { passed: execution.passed, defectCount: report.defectCount };
          },
          repair: async () => {
            const reportRun = [...projects.listAgentRuns(taskId)]
              .reverse()
              .find((run) => run.agentId === "qa-report" && run.status === "succeeded" && run.result.failureReport);
            const workspace = listWorkspaceFiles(config.workspaceRoot, project.id, task.id);
            if (!reportRun?.result.failureReport || reportRun.result.failureReport.defectCount === 0 || !workspace) {
              return false;
            }

            const failureReport = reportRun.result.failureReport;
            const failureReportRunId = reportRun.id;
            const result = await withAgentResource(projects, "developer", project.id, task.id, () =>
              runDeveloperRepair(createMonitoredLlmProvider(config, projects), {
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
            saveProjectRun(iamActor, project, task, result);
            if (result.status !== "succeeded") {
              return false;
            }

            const repairedPath = writeWorkspaceFiles(
              config.workspaceRoot,
              project.id,
              task.id,
              result.files ?? result.outputArtifacts,
            );
            commitWorkspaceFiles(repairedPath, `Repair application defects for task ${task.id}`);
            return true;
          },
        });

        const stored = saveProjectRun(iamActor, project, task, qaRepairCycleRun({
            taskId: task.id,
            architecture,
            result: cycle,
            durationMs: Date.now() - started,
          }), );
        sendJson(response, 200, stored);
        return;
      }
    }

    const qaDefectMatch = /^\/projects\/([^/]+)\/tasks\/([^/]+)\/qa\/defects$/.exec(url.pathname);
    if (qaDefectMatch?.[1] && qaDefectMatch[2]) {
      const projectId = decodeURIComponent(qaDefectMatch[1]);
      const taskId = decodeURIComponent(qaDefectMatch[2]);
      const project = projects.getProject(projectId);
      const task = projects.getTask(taskId);
      if (!project || !task || task.projectId !== projectId) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }

      if (method === "GET") {
        sendJson(response, 200, {
          runs: projects
            .listAgentRuns(taskId)
            .filter(
              (run) =>
                run.agentId === "developer" &&
                run.result.inputReferences.some((reference) => reference.startsWith("qa-report-run:")),
            ),
        });
        return;
      }

      if (method === "POST") {
        const runs = projects.listAgentRuns(taskId);
        const reportRun = [...runs]
          .reverse()
          .find((run) => run.agentId === "qa-report" && run.status === "succeeded" && run.result.failureReport);
        if (!reportRun?.result.failureReport) {
          sendJson(response, 409, {
            error: "failure_report_required",
            message: "A stored QA failure report is required.",
          });
          return;
        }
        if (reportRun.result.failureReport.defectCount === 0) {
          sendJson(response, 409, {
            error: "defects_required",
            message: "The latest QA failure report has no defects to return.",
          });
          return;
        }

        const architectureRun = [...runs]
          .reverse()
          .find((run) => run.agentId === "architect" && run.status === "succeeded" && run.result.architecture);
        if (!architectureRun?.result.architecture) {
          sendJson(response, 409, {
            error: "architecture_required",
            message: "A successful Architect Agent run is required.",
          });
          return;
        }

        const workspace = listWorkspaceFiles(config.workspaceRoot, project.id, task.id);
        if (!workspace) {
          sendJson(response, 404, { error: "not_found" });
          return;
        }

        const architectureMarkdown =
          architectureRun.result.outputArtifacts.find((artifact) => artifact.name === "architecture.md")?.content ??
          architectureRun.result.architecture.architecture;
        const architecture = architectureRun.result.architecture;
        const architectureRunId = architectureRun.id;
        const failureReport = reportRun.result.failureReport;
        const failureReportRunId = reportRun.id;
        if (!failureReport) {
          sendJson(response, 409, {
            error: "defects_required",
            message: "A QA failure report with defects is required.",
          });
          return;
        }
        const result = await withAgentResource(projects, "developer", project.id, task.id, () =>
          runDeveloperRepair(createMonitoredLlmProvider(config, projects), {
            projectId: project.id,
            taskId: task.id,
            taskTitle: task.title,
            taskDescription: task.description,
            architectureRunId,
            architecture,
            architectureMarkdown,
            failureReportRunId,
            failureReport,
            currentFiles: workspace.files.map((file) => ({ name: file.path, content: file.content })),
          }),
        );
        const stored = saveProjectRun(iamActor, project, task, result);
        if (result.status !== "succeeded") {
          sendJson(response, 502, stored);
          return;
        }

        const workspacePath = writeWorkspaceFiles(
          config.workspaceRoot,
          project.id,
          task.id,
          result.files ?? result.outputArtifacts,
        );
        const git = commitWorkspaceFiles(workspacePath, `Repair application defects for task ${task.id}`);
        sendJson(response, 200, { ...stored, workspacePath, git, returnedDefects: reportRun.result.failureReport.defects });
        return;
      }
    }

    const qaReportMatch = /^\/projects\/([^/]+)\/tasks\/([^/]+)\/qa\/report$/.exec(url.pathname);
    if (qaReportMatch?.[1] && qaReportMatch[2]) {
      const projectId = decodeURIComponent(qaReportMatch[1]);
      const taskId = decodeURIComponent(qaReportMatch[2]);
      const project = projects.getProject(projectId);
      const task = projects.getTask(taskId);
      if (!project || !task || task.projectId !== projectId) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }

      if (method === "GET") {
        sendJson(response, 200, {
          runs: projects.listAgentRuns(taskId).filter((run) => run.agentId === "qa-report"),
        });
        return;
      }

      if (method === "POST") {
        const runs = projects.listAgentRuns(taskId);
        const executionRun = [...runs]
          .reverse()
          .find((run) => run.agentId === "qa-execute" && run.status === "succeeded" && run.result.testResults);
        if (!executionRun?.result.testResults) {
          sendJson(response, 409, {
            error: "test_results_required",
            message: "A stored QA execution result is required.",
          });
          return;
        }

        const qaRun = [...runs]
          .reverse()
          .find((run) => run.agentId === "qa" && run.status === "succeeded" && run.result.testPlan);
        const started = Date.now();
        const report = createQaFailureReport(executionRun.result.testResults, qaRun?.result.testPlan ?? null);
        const reportRun = qaFailureReportRun({
          taskId: task.id,
          executionRunId: executionRun.id,
          architecture: executionRun.result.architecture,
          report,
          durationMs: Date.now() - started,
        });
        const stored = saveProjectRun(iamActor, project, task, reportRun);
        writeWorkspaceFiles(config.workspaceRoot, project.id, task.id, reportRun.outputArtifacts);
        sendJson(response, 200, stored);
        return;
      }
    }

    const qaExecuteMatch = /^\/projects\/([^/]+)\/tasks\/([^/]+)\/qa\/execute$/.exec(url.pathname);
    if (qaExecuteMatch?.[1] && qaExecuteMatch[2]) {
      const projectId = decodeURIComponent(qaExecuteMatch[1]);
      const taskId = decodeURIComponent(qaExecuteMatch[2]);
      const project = projects.getProject(projectId);
      const task = projects.getTask(taskId);
      if (!project || !task || task.projectId !== projectId) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }

      if (method === "GET") {
        sendJson(response, 200, {
          runs: projects.listAgentRuns(taskId).filter((run) => run.agentId === "qa-execute"),
        });
        return;
      }

      if (method === "POST") {
        const qaRun = [...projects.listAgentRuns(taskId)]
          .reverse()
          .find((run) => run.agentId === "qa" && run.status === "succeeded" && run.result.testPlan);
        if (!qaRun?.result.testPlan) {
          sendJson(response, 409, {
            error: "test_plan_required",
            message: "A successful QA Agent test plan is required.",
          });
          return;
        }

        const workspacePath = workspacePathFor(config.workspaceRoot, project.id, task.id);
        if (!existsSync(workspacePath)) {
          sendJson(response, 404, { error: "not_found" });
          return;
        }

        const started = Date.now();
        const testPlan = qaRun.result.testPlan;
        const execution = await withGeneratedAppPort(config.generatedAppPort, (port) =>
          executeQaTestPlan(workspacePath, testPlan, port),
        );
        const executionRun = qaExecutionRun({
          taskId: task.id,
          qaRunId: qaRun.id,
          architecture: qaRun.result.architecture,
          execution,
          durationMs: Date.now() - started,
        });
        const stored = saveProjectRun(iamActor, project, task, executionRun);
        writeWorkspaceFiles(config.workspaceRoot, project.id, task.id, executionRun.outputArtifacts);
        sendJson(response, 200, stored);
        return;
      }
    }

    const qaMatch = /^\/projects\/([^/]+)\/tasks\/([^/]+)\/qa$/.exec(url.pathname);
    if (qaMatch?.[1] && qaMatch[2]) {
      const projectId = decodeURIComponent(qaMatch[1]);
      const taskId = decodeURIComponent(qaMatch[2]);
      const project = projects.getProject(projectId);
      const task = projects.getTask(taskId);
      if (!project || !task || task.projectId !== projectId) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }

      if (method === "GET") {
        sendJson(response, 200, {
          runs: projects.listAgentRuns(taskId).filter((run) => run.agentId === "qa"),
        });
        return;
      }

      if (method === "POST") {
        const runs = projects.listAgentRuns(taskId);
        const architectureRun = [...runs]
          .reverse()
          .find((run) => run.agentId === "architect" && run.status === "succeeded" && run.result.architecture);
        const developerRun = [...runs]
          .reverse()
          .find((run) => run.agentId === "developer" && run.status === "succeeded");
        const files = developerRun?.result.files ?? developerRun?.result.outputArtifacts ?? [];
        if (!architectureRun?.result.architecture || !developerRun || files.length === 0) {
          sendJson(response, 409, {
            error: "development_required",
            message: "A successful Developer Agent run is required.",
          });
          return;
        }

        const architecture = architectureRun.result.architecture;
        const architectureRunId = architectureRun.id;
        const developerRunId = developerRun.id;
        const result = await withAgentResource(projects, "qa", project.id, task.id, () =>
          runQaAgent(createMonitoredLlmProvider(config, projects), {
            projectId: project.id,
            taskId: task.id,
            taskTitle: task.title,
            taskDescription: task.description,
            architectureRunId,
            developerRunId,
            architecture,
            files,
          }),
        );
        const stored = saveProjectRun(iamActor, project, task, result);
        if (result.status === "succeeded") {
          writeWorkspaceFiles(config.workspaceRoot, project.id, task.id, result.outputArtifacts);
        }
        sendJson(response, result.status === "succeeded" ? 200 : 502, stored);
        return;
      }
    }

    const workspaceMatch = /^\/projects\/([^/]+)\/tasks\/([^/]+)\/workspace$/.exec(url.pathname);
    if (method === "GET" && workspaceMatch?.[1] && workspaceMatch[2]) {
      const projectId = decodeURIComponent(workspaceMatch[1]);
      const taskId = decodeURIComponent(workspaceMatch[2]);
      const project = projects.getProject(projectId);
      const task = projects.getTask(taskId);
      if (!project || !task || task.projectId !== projectId) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }

      const workspace = listWorkspaceFiles(config.workspaceRoot, project.id, task.id);
      if (!workspace) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }
      sendJson(response, 200, workspace);
      return;
    }

    const runMatch = /^\/projects\/([^/]+)\/tasks\/([^/]+)\/run$/.exec(url.pathname);
    if (method === "POST" && runMatch?.[1] && runMatch[2]) {
      const projectId = decodeURIComponent(runMatch[1]);
      const taskId = decodeURIComponent(runMatch[2]);
      const project = projects.getProject(projectId);
      const task = projects.getTask(taskId);
      if (!project || !task || task.projectId !== projectId) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }

      const workspacePath = workspacePathFor(config.workspaceRoot, project.id, task.id);
      if (!existsSync(workspacePath)) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }

      try {
        const result = await withGeneratedAppPort(config.generatedAppPort, (port) =>
          runWorkspaceApplication(workspacePath, port),
        );
        sendJson(response, result.greetingFound && result.statusCode === 200 ? 200 : 502, result);
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "Generated application failed to run.";
        sendJson(response, 502, { error: "run_failed", message });
      }
      return;
    }

    const agentRunMatch = /^\/agent-runs\/([^/]+)$/.exec(url.pathname);
    if (method === "GET" && agentRunMatch?.[1]) {
      const run = projects.getAgentRun(decodeURIComponent(agentRunMatch[1]));
      if (!run) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }
      sendJson(response, 200, run);
      return;
    }

    const taskMatch = /^\/tasks\/([^/]+)$/.exec(url.pathname);
    if (method === "PATCH" && taskMatch?.[1]) {
      const status = parseTaskStatus(await readJsonBody(request));
      const task = projects.updateTaskStatus(decodeURIComponent(taskMatch[1]), status);
      if (!task) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }
      sendJson(response, 200, task);
      return;
    }

    if (method === "GET" && url.pathname === "/github/status") {
      sendJson(response, 200, await describeGithubStatus(config));
      return;
    }

    if (method === "GET" && url.pathname === "/github/repositories") {
      sendJson(response, 200, { repositories: await listGithubRepositories(config) });
      return;
    }

    const taskGithubBranchMatch = /^\/projects\/([^/]+)\/tasks\/([^/]+)\/github\/branch$/.exec(url.pathname);
    if (taskGithubBranchMatch?.[1] && taskGithubBranchMatch[2] && (method === "GET" || method === "POST")) {
      const projectId = decodeURIComponent(taskGithubBranchMatch[1]);
      const taskId = decodeURIComponent(taskGithubBranchMatch[2]);
      const project = projects.getProject(projectId);
      const task = projects.getTask(taskId);
      if (!project || !task || task.projectId !== projectId) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }
      if (method === "GET") {
        const published = projects.getTaskBranch(taskId);
        if (!published || published.projectId !== projectId) {
          sendJson(response, 404, { error: "branch_not_published" });
          return;
        }
        sendJson(response, 200, published);
        return;
      }
      const repository = projects.getProjectRepository(projectId);
      if (!repository) {
        sendJson(response, 409, {
          error: "github_not_linked",
          message: "Link a GitHub repository before publishing a feature branch.",
        });
        return;
      }
      if (config.githubToken === "" && config.githubGitBaseUrl.startsWith("https://")) {
        sendJson(response, 503, { error: "github_unavailable", message: "A GitHub token is required." });
        return;
      }
      const workspacePath = workspacePathFor(config.workspaceRoot, projectId, taskId);
      if (!existsSync(join(workspacePath, ".git"))) {
        sendJson(response, 409, {
          error: "workspace_required",
          message: "A generated workspace with committed files is required.",
        });
        return;
      }
      const remoteUrl = `${config.githubGitBaseUrl}/${repository.owner}/${repository.name}.git`;
      try {
        const published = publishWorkspaceBranch(
          workspacePath,
          remoteUrl,
          featureBranchForTask(taskId),
          config.githubToken,
        );
        const stored = projects.saveTaskBranch(projectId, taskId, {
          branch: published.branch,
          commit: published.commit,
          remoteUrl,
        });
        sendJson(response, 200, stored);
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "Feature branch could not be published.";
        const code = message === "workspace_git_required" || message === "feature_branch_required" ? 409 : 502;
        sendJson(response, code, {
          error: code === 409 ? message : "github_push_failed",
          message,
        });
      }
      return;
    }

    const taskGithubPullMatch = /^\/projects\/([^/]+)\/tasks\/([^/]+)\/github\/pull-request$/.exec(url.pathname);
    if (taskGithubPullMatch?.[1] && taskGithubPullMatch[2] && (method === "GET" || method === "POST")) {
      const projectId = decodeURIComponent(taskGithubPullMatch[1]);
      const taskId = decodeURIComponent(taskGithubPullMatch[2]);
      const project = projects.getProject(projectId);
      const task = projects.getTask(taskId);
      if (!project || !task || task.projectId !== projectId) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }
      if (method === "GET") {
        const stored = projects.getTaskPullRequest(taskId);
        if (!stored || stored.projectId !== projectId) {
          sendJson(response, 404, { error: "pull_request_not_found" });
          return;
        }
        sendJson(response, 200, stored);
        return;
      }
      const repository = projects.getProjectRepository(projectId);
      if (!repository) {
        sendJson(response, 409, {
          error: "github_not_linked",
          message: "Link a GitHub repository before opening a pull request.",
        });
        return;
      }
      const published = projects.getTaskBranch(taskId);
      if (!published || published.projectId !== projectId) {
        sendJson(response, 409, {
          error: "branch_not_published",
          message: "Publish a feature branch before opening a pull request.",
        });
        return;
      }
      const existing = projects.getTaskPullRequest(taskId);
      if (existing && existing.projectId === projectId) {
        sendJson(response, 200, existing);
        return;
      }
      if (config.githubToken === "") {
        sendJson(response, 503, { error: "github_unavailable", message: "A GitHub token is required." });
        return;
      }
      const workspacePath = workspacePathFor(config.workspaceRoot, projectId, taskId);
      if (!existsSync(join(workspacePath, ".git"))) {
        sendJson(response, 409, {
          error: "workspace_required",
          message: "A generated workspace with committed files is required.",
        });
        return;
      }
      const remoteUrl = `${config.githubGitBaseUrl}/${repository.owner}/${repository.name}.git`;
      try {
        const prepared = preparePullRequestBranch(
          workspacePath,
          remoteUrl,
          published.branch,
          repository.defaultBranch,
          config.githubToken,
        );
        projects.saveTaskBranch(projectId, taskId, {
          branch: prepared.branch,
          commit: prepared.commit,
          remoteUrl,
        });
        const created = await createGithubPullRequest(config, repository.owner, repository.name, {
          title: `Publish generated work for task ${taskId}`,
          head: prepared.branch,
          base: repository.defaultBranch,
          body: `Generated application work for task ${taskId} at commit ${prepared.commit}.`,
        });
        const stored = projects.saveTaskPullRequest(projectId, taskId, {
          number: created.number,
          title: created.title,
          htmlUrl: created.htmlUrl,
          state: created.state,
          head: created.head === "" ? prepared.branch : created.head,
          base: created.base === "" ? repository.defaultBranch : created.base,
          commit: prepared.commit,
        });
        sendJson(response, 201, stored);
      } catch (error: unknown) {
        if (error instanceof GithubError) {
          throw error;
        }
        const message = error instanceof Error ? error.message : "Pull request could not be opened.";
        const code =
          message === "workspace_git_required" ||
          message === "feature_branch_required" ||
          message === "base_branch_required"
            ? 409
            : 502;
        sendJson(response, code, {
          error: code === 409 ? message : "github_pull_request_failed",
          message,
        });
      }
      return;
    }

    const projectGithubCreateMatch = /^\/projects\/([^/]+)\/github\/create$/.exec(url.pathname);
    if (method === "POST" && projectGithubCreateMatch?.[1]) {
      const project = projects.getProject(decodeURIComponent(projectGithubCreateMatch[1]));
      if (!project) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }
      if (projects.getProjectRepository(project.id)) {
        sendJson(response, 409, {
          error: "github_already_linked",
          message: "This project is already linked to a GitHub repository.",
        });
        return;
      }
      const input = parseGithubCreate(await readOptionalJsonBody(request));
      const created = await createGithubRepository(
        config,
        input.name ?? repositoryNameForProject(project),
        project.description,
        input.private,
      );
      const linked = projects.linkProjectRepository(project.id, created);
      sendJson(response, 201, linked);
      return;
    }

    const projectGithubMatch = /^\/projects\/([^/]+)\/github$/.exec(url.pathname);
    if (projectGithubMatch?.[1] && (method === "GET" || method === "POST")) {
      const project = projects.getProject(decodeURIComponent(projectGithubMatch[1]));
      if (!project) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }
      if (method === "GET") {
        const linked = projects.getProjectRepository(project.id);
        if (!linked) {
          sendJson(response, 404, { error: "github_not_linked" });
          return;
        }
        sendJson(response, 200, linked);
        return;
      }
      if (projects.getProjectRepository(project.id)) {
        sendJson(response, 409, {
          error: "github_already_linked",
          message: "This project is already linked to a GitHub repository.",
        });
        return;
      }
      const input = parseGithubLink(await readJsonBody(request));
      const repository = await getGithubRepository(config, input.owner, input.name);
      const linked = projects.linkProjectRepository(project.id, repository);
      sendJson(response, 201, linked);
      return;
    }

    const projectMatch = /^\/projects\/([^/]+)$/.exec(url.pathname);
    if (method === "GET" && projectMatch?.[1]) {
      const project = projects.getProject(decodeURIComponent(projectMatch[1]));
      if (!project) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }
      sendJson(response, 200, project);
      return;
    }

    sendJson(response, 404, { error: "not_found" });
  } catch (error: unknown) {
    if (error instanceof ProjectValidationError) {
      sendJson(response, 400, { error: "invalid_project", message: error.message });
      return;
    }

    if (error instanceof TaskValidationError) {
      sendJson(response, 400, { error: "invalid_task", message: error.message });
      return;
    }

    if (error instanceof RequirementValidationError) {
      sendJson(response, 400, { error: "invalid_requirement", message: error.message });
      return;
    }

    if (error instanceof GithubValidationError) {
      sendJson(response, 400, { error: "invalid_github", message: error.message });
      return;
    }

    if (error instanceof GithubError) {
      const statusCode =
        error.code === "github_unavailable"
          ? 503
          : error.code === "github_repository_not_found"
            ? 404
            : error.code === "github_repository_exists"
              ? 409
              : 502;
      sendJson(response, statusCode, { error: error.code, message: error.message });
      return;
    }

    if (error instanceof OidcError) {
      sendJson(response, authErrorStatus(error), { error: error.code, message: error.message });
      return;
    }

    if (error instanceof LlmError) {
      const statusCode =
        error.code === "invalid_llm"
          ? 400
          : error.code === "llm_unavailable"
            ? 503
            : error.code === "llm_budget_exceeded"
              ? 429
              : 502;
      sendJson(response, statusCode, { error: error.code, message: error.message });
      return;
    }

    const message = error instanceof Error ? error.message : "Unknown request error";
    logger.error("request failed", { method, path: url.pathname, message });
    sendJson(response, 500, { error: "internal_error" });
  }
}

export function startFactoryServer(
  config: FactoryConfig,
  logger: Logger,
  projects: ProjectStore,
  port: number = config.apiPort,
  now?: () => number,
): Promise<Server> {
  const server = createFactoryServer(config, logger, projects, now);

  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, config.apiHost, () => {
      const address = server.address();
      const listeningPort = address && typeof address === "object" ? address.port : port;
      logger.info("api listening", {
        host: config.apiHost,
        port: listeningPort,
      });
      resolve(server);
    });
  });
}
