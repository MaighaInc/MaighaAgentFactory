import assert from "node:assert/strict";
import { generateKeyPairSync, randomUUID, sign, type KeyObject } from "node:crypto";
import { createServer as createHttpServer, type Server } from "node:http";
import { mkdtempSync, rmSync, existsSync } from "node:fs";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { loadConfig } from "../config.js";
import { createLogger } from "../logger.js";
import { openProjectStore, type ProjectStore } from "../projects/store.js";
import { startFactoryServer } from "../server.js";
import { workflowRunIdentity } from "./identity.js";

// Test double for Maigha IAM. It publishes a real RS256 JWKS and implements
// POST /api/v1/authz/check with organization and project scope inheritance.
// The live system uses the real IAM product (products/iam).

interface Grant {
  subject: string;
  organizationId: string;
  type: "organization" | "project";
  id: string | null;
  permission: string;
}

interface IssuedToken {
  claims: Record<string, unknown>;
  sid: string;
  revoked: boolean;
}

const allOrgPermissions = [
  "projects:read",
  "projects:manage",
  "requirements:read",
  "requirements:write",
  "agents:read",
  "agents:create",
  "agents:execute",
  "agents:configure",
  "workflows:read",
  "workflows:create",
  "workflows:execute",
  "workflows:approve",
  "audit:read",
  "workbench:manage",
];

class FakeIam {
  readonly privateKey: KeyObject;
  readonly kid = "phase2-test-key";
  readonly tokens = new Map<string, IssuedToken>();
  readonly grants: Grant[] = [];
  issuer = "http://127.0.0.1:0";
  private readonly jwksJson: string;
  private server: Server | null = null;

  constructor() {
    const pair = generateKeyPairSync("rsa", { modulusLength: 2048 });
    this.privateKey = pair.privateKey;
    const jwk = pair.publicKey.export({ format: "jwk" }) as Record<string, unknown>;
    this.jwksJson = JSON.stringify({ keys: [{ ...jwk, kid: this.kid, alg: "RS256", use: "sig" }] });
  }

  async start(): Promise<string> {
    const server = createHttpServer((request, response) => {
      void this.handle(request.url ?? "/", request.headers.authorization ?? "", request, response);
    });
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    this.server = server;
    const port = (server.address() as AddressInfo).port;
    this.issuer = `http://127.0.0.1:${port}`;
    return `http://127.0.0.1:${port}`;
  }

  async stop(): Promise<void> {
    const server = this.server;
    if (!server) {
      return;
    }
    server.closeAllConnections();
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }

  grant(grant: Grant): void {
    this.grants.push(grant);
  }

  revokeToken(subject: string): void {
    for (const token of this.tokens.values()) {
      if (token.claims.sub === subject) {
        token.revoked = true;
      }
    }
  }

  grantOwner(subject: string, organizationId: string): void {
    for (const permission of allOrgPermissions) {
      this.grants.push({ subject, organizationId, type: "organization", id: organizationId, permission });
    }
  }

  tokenFor(input: {
    subject: string;
    email: string;
    audience?: string;
    expiresInSeconds?: number;
    issuer?: string;
  }): string {
    const now = Math.floor(Date.now() / 1000);
    const sid = `sid-${input.subject}`;
    const claims = {
      iss: input.issuer ?? this.issuer,
      sub: input.subject,
      aud: input.audience ?? "maigha-agent-factory",
      iat: now,
      exp: now + (input.expiresInSeconds ?? 300),
      jti: randomUUID(),
      subject_type: "user",
      email: input.email,
      sid,
    };
    const header = Buffer.from(JSON.stringify({ alg: "RS256", typ: "JWT", kid: this.kid })).toString("base64url");
    const payload = Buffer.from(JSON.stringify(claims)).toString("base64url");
    const signature = sign("RSA-SHA256", Buffer.from(`${header}.${payload}`), this.privateKey).toString("base64url");
    this.tokens.set(String(claims.jti), { claims, sid, revoked: false });
    return `${header}.${payload}.${signature}`;
  }

  private async handle(
    url: string,
    authorization: string,
    request: import("node:http").IncomingMessage,
    response: import("node:http").ServerResponse,
  ): Promise<void> {
    if (url === "/api/v1/.well-known/jwks.json") {
      response.writeHead(200, { "content-type": "application/json" });
      response.end(this.jwksJson);
      return;
    }
    if (url === "/api/v1/authz/check" && request.method === "POST") {
      const chunks: Buffer[] = [];
      for await (const chunk of request) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk as Uint8Array));
      }
      let body: { permission?: string; resource?: { organizationId?: string; type?: string; id?: string } };
      try {
        body = JSON.parse(Buffer.concat(chunks).toString("utf8")) as typeof body;
      } catch {
        response.writeHead(400, { "content-type": "application/json" });
        response.end(JSON.stringify({ error: "invalid_body" }));
        return;
      }
      const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
      let payload: { jti?: string; sub?: string } = {};
      try {
        payload = JSON.parse(Buffer.from(token.split(".")[1] ?? "", "base64url").toString("utf8")) as typeof payload;
      } catch {
        payload = {};
      }
      const issued = payload.jti ? this.tokens.get(payload.jti) : undefined;
      if (!issued) {
        response.writeHead(401, { "content-type": "application/json" });
        response.end(JSON.stringify({ error: "invalid_token" }));
        return;
      }
      if (issued.revoked) {
        response.writeHead(401, { "content-type": "application/json" });
        response.end(JSON.stringify({ error: "session_revoked" }));
        return;
      }
      const permission = body.permission ?? "";
      const resource = body.resource ?? {};
      const organizationId = resource.organizationId ?? "";
      const subject = String(issued.claims.sub);
      const matching = this.grants.filter((grant) => {
        if (grant.subject !== subject || grant.permission !== permission || grant.organizationId !== organizationId) {
          return false;
        }
        if (grant.type === "organization") {
          return true;
        }
        return resource.type === "project" && grant.id === resource.id;
      });
      const allowed = matching.length > 0;
      response.writeHead(200, { "content-type": "application/json" });
      response.end(
        JSON.stringify({
          allowed,
          reason: allowed ? (matching.some((grant) => grant.type === "organization") ? "platform_binding" : "role_binding") : "no_binding",
          membershipStatus: "active",
        }),
      );
      return;
    }
    response.writeHead(404, { "content-type": "application/json" });
    response.end(JSON.stringify({ error: "not_found" }));
  }
}

interface Harness {
  baseUrl: string;
  workspaceRoot: string;
  iam: FakeIam;
  iamUrl: string;
}

async function withIamEnvironment(run: (harness: Harness) => Promise<void>): Promise<void> {
  const iam = new FakeIam();
  const iamUrl = await iam.start();
  const workspaceRoot = mkdtempSync(join(tmpdir(), "maigha-phase2-workspace-"));
  const config = loadConfig({
    NODE_ENV: "test",
    LOG_LEVEL: "error",
    FACTORY_NAME: "Factory Phase 2 Test",
    API_HOST: "127.0.0.1",
    API_PORT: "3800",
    WORKSPACE_ROOT: workspaceRoot,
    GENERATED_APP_PORT: "3812",
    LLM_PROVIDER: "mock",
    IAM_ISSUER: iamUrl,
    IAM_AUDIENCE: "maigha-agent-factory",
  });
  const logger = createLogger(config.logLevel);
  const projects: ProjectStore = openProjectStore(":memory:");
  const server = await startFactoryServer(config, logger, projects, 0);
  try {
    const address = server.address() as AddressInfo;
    await run({ baseUrl: `http://127.0.0.1:${address.port}`, workspaceRoot, iam, iamUrl });
  } finally {
    server.closeAllConnections();
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
    projects.close();
    await iam.stop();
    rmSync(workspaceRoot, { recursive: true, force: true });
  }
}

interface ApiResponse {
  status: number;
  body: Record<string, unknown>;
}

async function call(
  baseUrl: string,
  method: string,
  path: string,
  options: { token?: string; organizationId?: string; workspaceId?: string; body?: unknown } = {},
): Promise<ApiResponse> {
  const headers: Record<string, string> = { accept: "application/json" };
  if (options.token !== undefined) {
    headers.authorization = `Bearer ${options.token}`;
  }
  if (options.organizationId !== undefined) {
    headers["x-organization-id"] = options.organizationId;
  }
  if (options.workspaceId !== undefined) {
    headers["x-workspace-id"] = options.workspaceId;
  }
  if (options.body !== undefined) {
    headers["content-type"] = "application/json";
  }
  const init: RequestInit = { method, headers };
  if (options.body !== undefined) {
    init.body = JSON.stringify(options.body);
  }
  const response = await fetch(`${baseUrl}${path}`, init);
  let body: Record<string, unknown> = {};
  try {
    body = (await response.json()) as Record<string, unknown>;
  } catch {
    body = {};
  }
  return { status: response.status, body };
}

test("IAM authentication adapter rejects missing, foreign-audience, and expired tokens, and requires organization context", async () => {
  await withIamEnvironment(async ({ baseUrl, iam }) => {
    const orgId = "org-auth";
    iam.grantOwner("user-alice", orgId);

    const noToken = await call(baseUrl, "GET", "/projects");
    assert.equal(noToken.status, 401);
    assert.equal(noToken.body.error, "authentication_required");

    const foreignToken = iam.tokenFor({ subject: "user-alice", email: "alice@example.com", audience: "other-product" });
    const foreign = await call(baseUrl, "GET", "/projects", { token: foreignToken, organizationId: orgId });
    assert.equal(foreign.status, 401);
    assert.equal(foreign.body.error, "iam_token_invalid");

    const expiredToken = iam.tokenFor({ subject: "user-alice", email: "alice@example.com", expiresInSeconds: -10 });
    const expired = await call(baseUrl, "GET", "/projects", { token: expiredToken, organizationId: orgId });
    assert.equal(expired.status, 401);
    assert.equal(expired.body.error, "iam_token_expired");

    const token = iam.tokenFor({ subject: "user-alice", email: "alice@example.com" });
    const noOrg = await call(baseUrl, "GET", "/projects", { token });
    assert.equal(noOrg.status, 400);
    assert.equal(noOrg.body.error, "organization_context_required");

    const health = await call(baseUrl, "GET", "/health");
    assert.equal(health.status, 200);
  });
});

test("Phase 2 vertical slice: org and project context, agent provisioning, scoped execution, denials, audit, and execution history", async () => {
  await withIamEnvironment(async ({ baseUrl, iam, workspaceRoot }) => {
    const orgA = "org-alpha";
    const orgB = "org-bravo";
    const workspaceA = "ws-alpha-1";
    iam.grantOwner("user-alice", orgA);
    iam.grantOwner("user-carol", orgB);
    for (const permission of ["projects:read", "agents:read", "agents:execute", "workflows:read", "workflows:execute"]) {
      iam.grant({ subject: "user-bob", organizationId: orgA, type: "project", id: "pending-project", permission });
    }

    const aliceToken = iam.tokenFor({ subject: "user-alice", email: "alice@example.com" });
    const bobToken = iam.tokenFor({ subject: "user-bob", email: "bob@example.com" });
    const carolToken = iam.tokenFor({ subject: "user-carol", email: "carol@example.com" });

    // Organization and project context
    const projectOne = await call(baseUrl, "POST", "/projects", {
      token: aliceToken,
      organizationId: orgA,
      workspaceId: workspaceA,
      body: { name: "Project A1P1", description: "Allowed project for the release agent." },
    });
    assert.equal(projectOne.status, 201);
    const projectOneId = String(projectOne.body.id);
    assert.equal(projectOne.body.organizationId, orgA);
    assert.equal(projectOne.body.workspaceId, workspaceA);

    const projectTwo = await call(baseUrl, "POST", "/projects", {
      token: aliceToken,
      organizationId: orgA,
      workspaceId: workspaceA,
      body: { name: "Project A1P2", description: "Confidential project the agent must not use." },
    });
    assert.equal(projectTwo.status, 201);
    const projectTwoId = String(projectTwo.body.id);

    // Bob's project grant now points at the real project one id.
    for (const grant of iam.grants) {
      if (grant.subject === "user-bob" && grant.id === "pending-project") {
        grant.id = projectOneId;
      }
    }
    iam.grantOwner("user-carol", orgB);
    const carolProject = await call(baseUrl, "POST", "/projects", {
      token: carolToken,
      organizationId: orgB,
      body: { name: "Project B1P1", description: "Another tenant's project." },
    });
    assert.equal(carolProject.status, 201);

    const aliceProjects = await call(baseUrl, "GET", "/projects", { token: aliceToken, organizationId: orgA });
    assert.equal(aliceProjects.status, 200);
    assert.equal((aliceProjects.body.projects as unknown[]).length, 2);

    // Bob has only a project-scoped binding, so the organization-wide list is denied.
    const bobProjects = await call(baseUrl, "GET", "/projects", { token: bobToken, organizationId: orgA });
    assert.equal(bobProjects.status, 403);
    assert.equal(bobProjects.body.error, "permission_denied");
    const bobGrantedProject = await call(baseUrl, "GET", `/projects/${projectOneId}`, {
      token: bobToken,
      organizationId: orgA,
    });
    assert.equal(bobGrantedProject.status, 200);

    const carolProjects = await call(baseUrl, "GET", "/projects", { token: carolToken, organizationId: orgB });
    assert.equal((carolProjects.body.projects as unknown[]).length, 1);

    const crossTenantProject = await call(baseUrl, "GET", `/projects/${projectOneId}`, {
      token: carolToken,
      organizationId: orgB,
    });
    assert.equal(crossTenantProject.status, 403);
    assert.equal(crossTenantProject.body.error, "cross_tenant_access_denied");

    const bobForbiddenProject = await call(baseUrl, "GET", `/projects/${projectTwoId}`, {
      token: bobToken,
      organizationId: orgA,
    });
    assert.equal(bobForbiddenProject.status, 403);
    assert.equal(bobForbiddenProject.body.error, "permission_denied");

    // Agent provisioning: defaults plus a scoped agent with a service identity.
    const defaults = await call(baseUrl, "GET", "/agents", { token: aliceToken, organizationId: orgA });
    assert.equal(defaults.status, 200);
    const defaultAgents = defaults.body.agents as Array<{ agentType: string }>;
    assert.deepEqual(
      defaultAgents.map((agent) => agent.agentType),
      ["architect", "developer", "qa", "devops"],
    );

    const bobCreateAgent = await call(baseUrl, "POST", "/agents", {
      token: bobToken,
      organizationId: orgA,
      body: { name: "Bob Agent", agentType: "architect" },
    });
    assert.equal(bobCreateAgent.status, 403);
    assert.equal(bobCreateAgent.body.error, "permission_denied");

    const createdAgent = await call(baseUrl, "POST", "/agents", {
      token: aliceToken,
      organizationId: orgA,
      body: {
        name: "Release Architect",
        agentType: "architect",
        description: "Architecture agent limited to project A1P1.",
        allowedProjectIds: [projectOneId],
        serviceIdentityId: "svc-release-architect",
      },
    });
    assert.equal(createdAgent.status, 201);
    const agent = createdAgent.body.agent as Record<string, unknown>;
    const agentId = String(agent.id);
    assert.equal(agent.organizationId, orgA);
    assert.equal(agent.serviceIdentityId, "svc-release-architect");
    assert.deepEqual(agent.allowedProjectIds, [projectOneId]);
    assert.deepEqual(agent.permissions, ["project:read", "llm:invoke", "workspace:write"]);

    const configuredAgent = await call(baseUrl, "PATCH", `/agents/${agentId}`, {
      token: aliceToken,
      organizationId: orgA,
      body: { description: "Updated description.", allowedProjectIds: [projectOneId] },
    });
    assert.equal(configuredAgent.status, 200);
    assert.equal((configuredAgent.body.agent as Record<string, unknown>).description, "Updated description.");

    // Scoped execution on the allowed project as alice
    const execute = await call(baseUrl, "POST", `/agents/${agentId}/execute`, {
      token: aliceToken,
      organizationId: orgA,
      body: { projectId: projectOneId, input: "Design a hello world web application." },
    });
    assert.equal(execute.status, 201);
    const execution = execute.body.execution as Record<string, unknown>;
    assert.equal(execution.status, "succeeded");
    assert.equal(execution.agentId, agentId);
    assert.equal(execution.agentType, "architect");
    assert.equal(execution.organizationId, orgA);
    assert.equal(execution.workspaceId, workspaceA);
    assert.equal(execution.projectId, projectOneId);
    assert.equal(execution.initiatingUserId, "user-alice");
    assert.equal(execution.serviceIdentityId, "svc-release-architect");
    assert.deepEqual(execution.grantedPermissions, ["project:read", "llm:invoke", "workspace:write"]);
    assert.equal(typeof execution.taskId, "string");
    assert.equal(typeof execution.executionId, "string");
    const taskId = String(execution.taskId);
    const executionId = String(execution.executionId);
    assert.ok(existsSync(join(workspaceRoot, projectOneId, taskId)));

    // Execution history
    const agentExecutions = await call(baseUrl, "GET", `/agents/${agentId}/executions`, {
      token: aliceToken,
      organizationId: orgA,
    });
    assert.equal(agentExecutions.status, 200);
    assert.equal((agentExecutions.body.executions as unknown[]).length, 1);

    const executionById = await call(baseUrl, "GET", `/executions/${execution.id as string}`, {
      token: aliceToken,
      organizationId: orgA,
    });
    assert.equal(executionById.status, 200);
    assert.equal((executionById.body.execution as Record<string, unknown>).serviceIdentityId, "svc-release-architect");

    // Bob can execute on his granted project (no task id: a new task is created)
    const bobExecute = await call(baseUrl, "POST", `/agents/${agentId}/execute`, {
      token: bobToken,
      organizationId: orgA,
      body: { projectId: projectOneId, input: "Draft a small API design." },
    });
    assert.equal(bobExecute.status, 201);
    assert.equal((bobExecute.body.execution as Record<string, unknown>).initiatingUserId, "user-bob");

    // Unauthorized project: agent scope denies even though alice is org owner
    const scopeDenied = await call(baseUrl, "POST", `/agents/${agentId}/execute`, {
      token: aliceToken,
      organizationId: orgA,
      body: { projectId: projectTwoId, input: "Use the confidential project." },
    });
    assert.equal(scopeDenied.status, 403);
    assert.equal(scopeDenied.body.error, "agent_scope_denied");

    // Bob has no IAM grant on project two
    const bobDenied = await call(baseUrl, "POST", `/agents/${agentId}/execute`, {
      token: bobToken,
      organizationId: orgA,
      body: { projectId: projectTwoId, input: "Try the confidential project." },
    });
    assert.equal(bobDenied.status, 403);
    assert.equal(bobDenied.body.error, "permission_denied");

    // Carol cannot use alice's agent from another organization
    const carolDenied = await call(baseUrl, "POST", `/agents/${agentId}/execute`, {
      token: carolToken,
      organizationId: orgB,
      body: { projectId: String(carolProject.body.id) },
    });
    assert.equal(carolDenied.status, 403);
    assert.equal(carolDenied.body.error, "cross_tenant_access_denied");

    // Agent permissions: remove a required permission and execute
    const reducedPermissions = await call(baseUrl, "PATCH", `/agents/${agentId}`, {
      token: aliceToken,
      organizationId: orgA,
      body: { permissions: ["project:read"] },
    });
    assert.equal(reducedPermissions.status, 200);
    const permissionDenied = await call(baseUrl, "POST", `/agents/${agentId}/execute`, {
      token: aliceToken,
      organizationId: orgA,
      body: { projectId: projectOneId, input: "Run without llm:invoke." },
    });
    assert.equal(permissionDenied.status, 403);
    assert.equal(permissionDenied.body.error, "agent_permission_denied");

    // Disabled agent cannot execute
    const disabled = await call(baseUrl, "PATCH", `/agents/${agentId}`, {
      token: aliceToken,
      organizationId: orgA,
      body: { permissions: ["project:read", "llm:invoke", "workspace:write"], status: "disabled" },
    });
    assert.equal(disabled.status, 200);
    const disabledDenied = await call(baseUrl, "POST", `/agents/${agentId}/execute`, {
      token: aliceToken,
      organizationId: orgA,
      body: { projectId: projectOneId, input: "Run while disabled." },
    });
    assert.equal(disabledDenied.status, 409);
    assert.equal(disabledDenied.body.error, "agent_disabled");

    // Execution audit records
    const bobAudit = await call(baseUrl, "GET", "/audit-events", { token: bobToken, organizationId: orgA });
    assert.equal(bobAudit.status, 403);
    const aliceAudit = await call(baseUrl, "GET", "/audit-events?limit=200", { token: aliceToken, organizationId: orgA });
    assert.equal(aliceAudit.status, 200);
    const events = aliceAudit.body.events as Array<{ action: string; outcome: string; actorEmail: string; detail: Record<string, unknown> }>;
    const actions = new Set(events.map((event) => event.action));
    for (const required of [
      "project.created",
      "agent.created",
      "agent.configured",
      "agent.execution.started",
      "agent.execution.completed",
    ]) {
      assert.ok(actions.has(required), `missing audit action ${required}`);
    }
    const completed = events.filter((event) => event.action === "agent.execution.completed" && event.outcome === "succeeded");
    assert.ok(completed.length >= 2);
    assert.ok(completed.some((event) => event.detail.serviceIdentityId === "svc-release-architect"));
    const denied = events.filter((event) => event.outcome === "denied");
    assert.ok(denied.some((event) => event.actorEmail === "alice@example.com" && event.detail.reason === "agent_scope_denied"));
    assert.ok(denied.some((event) => event.actorEmail === "bob@example.com"));
    assert.ok(denied.some((event) => event.actorEmail === "bob@example.com" && event.detail.reason === "no_binding"));

    // A cross-tenant denial is recorded in the caller's organization audit log.
    const carolAudit = await call(baseUrl, "GET", "/audit-events", { token: carolToken, organizationId: orgB });
    assert.equal(carolAudit.status, 200);
    const carolEvents = carolAudit.body.events as Array<{ outcome: string; actorEmail: string; detail: Record<string, unknown> }>;
    assert.ok(
      carolEvents.some(
        (event) => event.outcome === "denied" && event.actorEmail === "carol@example.com" && event.detail.reason === "cross_tenant",
      ),
    );

    // Execution history is tenant scoped
    const carolExecutions = await call(baseUrl, "GET", "/executions", { token: carolToken, organizationId: orgB });
    assert.equal(carolExecutions.status, 200);
    assert.equal((carolExecutions.body.executions as unknown[]).length, 0);
    const carolExecutionById = await call(baseUrl, "GET", `/executions/${execution.id as string}`, {
      token: carolToken,
      organizationId: orgB,
    });
    assert.equal(carolExecutionById.status, 403);

    // Revoked IAM session is denied on the next request
    iam.revokeToken("user-bob");
    const revoked = await call(baseUrl, "GET", "/projects", { token: bobToken, organizationId: orgA });
    assert.equal(revoked.status, 401);
    assert.equal(revoked.body.error, "session_revoked");
  });
});

test("workflow creation uses the IAM user as submitter and workflow agent runs record the workflow execution identity", async () => {
  await withIamEnvironment(async ({ baseUrl, iam }) => {
    const orgId = "org-workflow";
    iam.grantOwner("user-alice", orgId);
    const token = iam.tokenFor({ subject: "user-alice", email: "alice@example.com" });
    const project = await call(baseUrl, "POST", "/projects", {
      token,
      organizationId: orgId,
      body: { name: "Workflow Project", description: "Project for workflow identity checks." },
    });
    const projectId = String(project.body.id);
    const task = await call(baseUrl, "POST", `/projects/${projectId}/tasks`, {
      token,
      organizationId: orgId,
      body: { title: "Build a page", description: "Build a simple page." },
    });
    assert.equal(task.status, 201);
    const taskId = String(task.body.id);
    const workflow = await call(baseUrl, "POST", `/projects/${projectId}/tasks/${taskId}/workflow`, {
      token,
      organizationId: orgId,
    });
    assert.equal(workflow.status, 201);
    assert.equal(workflow.body.submittedBy, "user-alice");
  });

  // Workflow stage identity helper: workflow id, project tenant, and submitter
  // are attached to each run saved by a workflow stage.
  const store = openProjectStore(":memory:");
  try {
    const project = store.createProject({ name: "Identity Project", description: "Identity check." }, { organizationId: "org-x", workspaceId: "ws-x" });
    const task = store.createTask(project.id, { title: "Task", description: "Task." });
    assert.ok(task);
    const workflow = store.createWorkflow(project.id, task.id, "user-alice");
    assert.ok(workflow);
    const identity = workflowRunIdentity(workflow.workflow, project);
    const run = store.saveAgentRun(
      project.id,
      task.id,
      { agentId: "architect", status: "succeeded", outputArtifacts: [] } as unknown as Parameters<ProjectStore["saveAgentRun"]>[2],
      identity,
    );
    assert.equal(run.workflowId, workflow.workflow.id);
    assert.equal(run.organizationId, "org-x");
    assert.equal(run.workspaceId, "ws-x");
    assert.equal(run.initiatingUserId, "user-alice");
    assert.deepEqual(run.grantedPermissions, ["workflow:execute"]);
    assert.equal(run.executionId, identity.executionId);
  } finally {
    store.close();
  }
});

test("legacy mode without IAM configuration keeps the original open local API", async () => {
  const workspaceRoot = mkdtempSync(join(tmpdir(), "maigha-legacy-workspace-"));
  const config = loadConfig({
    NODE_ENV: "test",
    LOG_LEVEL: "error",
    API_HOST: "127.0.0.1",
    API_PORT: "3800",
    WORKSPACE_ROOT: workspaceRoot,
    LLM_PROVIDER: "mock",
  });
  const projects = openProjectStore(":memory:");
  const server = await startFactoryServer(config, createLogger("error"), projects, 0);
  try {
    const address = server.address() as AddressInfo;
    const baseUrl = `http://127.0.0.1:${address.port}`;
    const created = await call(baseUrl, "POST", "/projects", { body: { name: "Legacy Project", description: "No IAM." } });
    assert.equal(created.status, 201);
    assert.equal(created.body.organizationId, null);
    const agents = await call(baseUrl, "GET", "/agents");
    assert.equal(agents.status, 200);
    assert.equal((agents.body.agents as unknown[]).length, 4);
    const session = await call(baseUrl, "GET", "/auth/session");
    assert.equal(session.status, 200);
    assert.equal(session.body.mode, undefined);
  } finally {
    server.closeAllConnections();
    await new Promise<void>((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
    projects.close();
    rmSync(workspaceRoot, { recursive: true, force: true });
  }
});

