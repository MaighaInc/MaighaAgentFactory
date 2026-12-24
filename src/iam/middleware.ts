import type { ProjectStore } from "../projects/store.js";
import { IamError, type IamClient, type IamResource } from "./client.js";

export interface IamActor {
  subject: string;
  email: string;
  subjectType: string;
  sessionId: string | null;
  organizationId: string;
  workspaceId: string | null;
  token: string;
}

export interface IamRequestSuccess {
  ok: true;
  actor: IamActor;
  projectId: string | null;
  permission: string;
  body: unknown;
}

export interface IamRequestFailure {
  ok: false;
  status: number;
  error: string;
  message: string;
  extra?: Record<string, unknown>;
}

export type IamRequestResult = IamRequestSuccess | IamRequestFailure;

export interface IamRequestInput {
  method: string;
  pathname: string;
  headers: Record<string, string | string[] | undefined>;
  requestId: string;
  sourceIp: string;
  readBody?: () => Promise<unknown>;
}

const headerPattern = /^[A-Za-z0-9._:-]{1,128}$/;

function headerValue(headers: IamRequestInput["headers"], name: string): string {
  const value = headers[name];
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

function isPublicPath(pathname: string): boolean {
  return pathname === "/health" || pathname.startsWith("/auth/");
}

export function isPublicIamPath(pathname: string): boolean {
  return isPublicPath(pathname);
}

// Maps an HTTP route to the IAM permission that the caller must hold for the
// request's organization or project scope.
export function permissionForRoute(method: string, pathname: string): string {
  const upper = method.toUpperCase();
  const read = upper === "GET" || upper === "HEAD";

  if (pathname === "/audit-events" || pathname.startsWith("/audit-events/")) {
    return "audit:read";
  }
  if (pathname === "/agents" || pathname.startsWith("/agents/")) {
    if (pathname === "/agents" && upper === "POST") {
      return "agents:create";
    }
    if (/^\/agents\/[^/]+\/execute$/.test(pathname) && upper === "POST") {
      return "agents:execute";
    }
    if (!read && /^\/agents\/[^/]+$/.test(pathname)) {
      return "agents:configure";
    }
    if (read) {
      return "agents:read";
    }
    return "agents:configure";
  }
  if (pathname.startsWith("/executions") || pathname.startsWith("/agent-runs")) {
    return "agents:read";
  }
  if (pathname === "/llm/complete") {
    return "agents:execute";
  }
  if (pathname.startsWith("/usage") || pathname === "/llm/status") {
    return "agents:read";
  }
  if (pathname === "/workflows" || pathname.startsWith("/workflows/")) {
    if (read) {
      return "workflows:read";
    }
    if (/^\/workflows\/[^/]+\/(approve|reject)$/.test(pathname)) {
      return "workflows:approve";
    }
    if (pathname === "/workflows/queue" && upper === "POST") {
      return "workflows:create";
    }
    return "workflows:execute";
  }
  if (pathname === "/projects" || pathname.startsWith("/projects/")) {
    if (read) {
      return "projects:read";
    }
    if (/\/requirements$/.test(pathname)) {
      return "requirements:write";
    }
    if (/\/(staging|github)(\/|$)/.test(pathname) || /\/docker\/push$/.test(pathname)) {
      return "workbench:manage";
    }
    if (/^\/projects\/[^/]+\/tasks$/.test(pathname)) {
      return "projects:manage";
    }
    if (/^\/projects\/[^/]+\/tasks\/[^/]+\//.test(pathname)) {
      return "agents:execute";
    }
    return "projects:manage";
  }
  if (pathname.startsWith("/tasks/")) {
    return read ? "projects:read" : "projects:manage";
  }
  if (pathname === "/workspaces" || pathname === "/settings" || pathname === "/github/status" || pathname === "/github/repositories") {
    return "projects:read";
  }
  return read ? "projects:read" : "projects:manage";
}

function deny(
  actor: IamActor | null,
  projects: ProjectStore,
  input: IamRequestInput,
  permission: string,
  result: IamRequestFailure,
  detail: Record<string, unknown>,
): IamRequestFailure {
  if (actor) {
    projects.recordAuditEvent({
      organizationId: actor.organizationId,
      actorSubject: actor.subject,
      actorEmail: actor.email,
      actorType: actor.subjectType,
      action: permission,
      targetType: "request",
      targetId: input.pathname,
      outcome: "denied",
      permission,
      projectId: typeof detail.projectId === "string" ? detail.projectId : null,
      requestId: input.requestId,
      sourceIp: input.sourceIp,
      detail,
    });
  }
  return result;
}

// Authenticates the bearer token, resolves the tenant and project context,
// and asks IAM for a fresh authorization decision.
export async function authorizeIamRequest(
  client: IamClient,
  projects: ProjectStore,
  input: IamRequestInput,
): Promise<IamRequestResult> {
  const { method, pathname, headers } = input;
  const authorization = headerValue(headers, "authorization");
  if (!authorization.startsWith("Bearer ")) {
    return { ok: false, status: 401, error: "authentication_required", message: "Send an IAM access token as a Bearer token." };
  }
  const token = authorization.slice("Bearer ".length).trim();
  let claims;
  try {
    claims = await client.verifyToken(token);
  } catch (error) {
    if (error instanceof IamError) {
      return { ok: false, status: error.status, error: error.code, message: error.message };
    }
    return { ok: false, status: 503, error: "iam_unavailable", message: "IAM token verification failed." };
  }

  const organizationId = headerValue(headers, "x-organization-id").trim();
  if (!headerPattern.test(organizationId)) {
    return {
      ok: false,
      status: 400,
      error: "organization_context_required",
      message: "Send the x-organization-id header with the organization id from IAM.",
    };
  }
  const workspaceHeader = headerValue(headers, "x-workspace-id").trim();
  const workspaceId = headerPattern.test(workspaceHeader) ? workspaceHeader : null;
  const actor: IamActor = {
    subject: claims.sub,
    email: claims.email,
    subjectType: claims.subjectType,
    sessionId: claims.sessionId,
    organizationId,
    workspaceId,
    token,
  };

  const permission = permissionForRoute(method, pathname);
  const upper = method.toUpperCase();
  let projectId: string | null = null;
  let body: unknown = undefined;
  let agentIdForTenant: string | null = null;

  const projectMatch = /^\/projects\/([^/]+)/.exec(pathname);
  const taskMatch = /^\/tasks\/([^/]+)/.exec(pathname);
  const workflowMatch = /^\/workflows\/([^/]+)/.exec(pathname);
  const executionMatch = /^\/(?:executions|agent-runs)\/([^/]+)/.exec(pathname);
  const agentMatch = /^\/agents\/([^/]+)(?:\/|$)/.exec(pathname);
  const agentExecuteMatch = /^\/agents\/([^/]+)\/execute$/.exec(pathname);

  if (projectMatch?.[1]) {
    projectId = decodeURIComponent(projectMatch[1]);
  } else if (taskMatch?.[1]) {
    projectId = projects.getTask(decodeURIComponent(taskMatch[1]))?.projectId ?? null;
  } else if (workflowMatch?.[1]) {
    projectId = projects.getWorkflow(decodeURIComponent(workflowMatch[1]))?.projectId ?? null;
  } else if (executionMatch?.[1]) {
    projectId = projects.getAgentRun(decodeURIComponent(executionMatch[1]))?.projectId ?? null;
  } else if (agentExecuteMatch?.[1] && upper === "POST") {
    try {
      body = input.readBody ? await input.readBody() : undefined;
    } catch {
      return { ok: false, status: 400, error: "invalid_body", message: "The request body must be valid JSON." };
    }
    const requested = (body as { projectId?: unknown } | null)?.projectId;
    projectId = typeof requested === "string" && requested !== "" ? requested : null;
    agentIdForTenant = decodeURIComponent(agentExecuteMatch[1]);
  } else if (agentMatch?.[1]) {
    agentIdForTenant = decodeURIComponent(agentMatch[1]);
  }

  if (agentIdForTenant !== null) {
    const agent = projects.getProvisionedAgent(agentIdForTenant);
    if (agent && agent.organizationId !== organizationId) {
      return deny(actor, projects, input, permission, {
        ok: false,
        status: 403,
        error: "cross_tenant_access_denied",
        message: "The resource belongs to another organization.",
      }, { reason: "cross_tenant", resourceType: "agent", resourceId: agentIdForTenant });
    }
  }

  let resource: IamResource = { organizationId, type: "organization", id: organizationId };
  if (projectId !== null) {
    const project = projects.getProject(projectId);
    if (!project) {
      return { ok: false, status: 404, error: "not_found", message: "The project was not found." };
    }
    if (project.organizationId !== organizationId) {
      return deny(actor, projects, input, permission, {
        ok: false,
        status: 403,
        error: "cross_tenant_access_denied",
        message: "The resource belongs to another organization.",
      }, { reason: "cross_tenant", resourceType: "project", resourceId: projectId, projectId });
    }
    resource = { organizationId, type: "project", id: project.iamProjectId ?? projectId };
  }

  let decision;
  try {
    decision = await client.authorize(token, permission, resource);
  } catch (error) {
    if (error instanceof IamError) {
      return { ok: false, status: error.status, error: error.code, message: error.message };
    }
    return { ok: false, status: 503, error: "iam_unavailable", message: "The IAM authorization check failed." };
  }
  if (!decision.allowed) {
    return deny(actor, projects, input, permission, {
      ok: false,
      status: 403,
      error: "permission_denied",
      message: "IAM denied this request.",
      extra: {
        permission,
        reason: decision.reason,
        membershipStatus: decision.membershipStatus,
      },
    }, { reason: decision.reason, projectId });
  }

  return { ok: true, actor, projectId, permission, body };
}
