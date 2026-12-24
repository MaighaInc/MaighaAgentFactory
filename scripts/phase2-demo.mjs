// Phase 2 live demonstration: Agent Factory integrated with the real Maigha IAM
// (IAM + PostgreSQL + Keycloak from products/iam) .
//
// Prerequisites:
//   1. In products/iam: docker compose up --build -d   (wait for Keycloak discovery 200)
//   2. In this repository: npm run build, then start Agent Factory in IAM mode:
//        IAM_ISSUER=http://127.0.0.1:4100 IAM_AUDIENCE=maigha-agent-factory \
//        DATABASE_PATH=data/phase2-demo.sqlite WORKSPACE_ROOT=data/phase2-workspaces \
//        API_PORT=3800 LLM_PROVIDER=mock LOG_LEVEL=error npm start
//   3. node scripts/phase2-demo.mjs
//
// It prints PASS/FAIL for each step and exits non-zero on failure.

const IAM = process.env.IAM_URL ?? "http://127.0.0.1:4100";
const FACTORY = process.env.FACTORY_URL ?? "http://127.0.0.1:3800";
const password = process.env.DEMO_PASSWORD ?? "Password123!";
const audience = process.env.IAM_AUDIENCE ?? "maigha-agent-factory";
const suffix = Date.now().toString(36);
let failures = 0;

function check(step, condition, detail) {
  if (condition) {
    console.log(`  PASS step ${step}: ${detail}`);
  } else {
    failures += 1;
    console.log(`  FAIL step ${step}: ${detail}`);
  }
}

class Browser {
  constructor() {
    this.cookies = new Map();
    this.csrf = "";
    this.user = null;
  }
  header() {
    return [...this.cookies.entries()].map(([k, v]) => `${k}=${v}`).join("; ");
  }
  store(headers) {
    const list = typeof headers.getSetCookie === "function" ? headers.getSetCookie() : [];
    for (const cookie of list) {
      const [pair] = cookie.split(";");
      const index = pair.indexOf("=");
      if (index < 0) continue;
      const name = pair.slice(0, index).trim();
      const value = pair.slice(index + 1).trim();
      if (value === "") this.cookies.delete(name);
      else this.cookies.set(name, value);
    }
  }
  async fetch(url, init = {}) {
    const headers = new Headers(init.headers ?? {});
    if (this.cookies.size > 0) headers.set("cookie", this.header());
    const res = await fetch(url, { ...init, headers, redirect: "manual" });
    this.store(res.headers);
    return res;
  }
  async json(method, path, body) {
    const headers = { accept: "application/json" };
    if (body !== undefined) headers["content-type"] = "application/json";
    if (method !== "GET" && this.csrf) headers["x-csrf-token"] = this.csrf;
    const res = await this.fetch(`${IAM}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await res.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = text;
    }
    return { status: res.status, body: data };
  }
  async login(email) {
    this.cookies.clear();
    this.csrf = "";
    const username = email.split("@")[0];
    const start = await this.fetch(`${IAM}/auth/login?login_hint=${encodeURIComponent(email)}`);
    let location = start.headers.get("location");
    let loginPage = null;
    for (let i = 0; i < 6 && location; i++) {
      const res = await this.fetch(location);
      if (res.status === 200) {
        loginPage = await res.text();
        break;
      }
      location = res.headers.get("location");
    }
    if (!loginPage) throw new Error(`No login page for ${email}`);
    const match = /<form[^>]*id="kc-form-login"[^>]*action="([^"]+)"/.exec(loginPage) ?? /<form[^>]*action="([^"]+)"/.exec(loginPage);
    if (!match) throw new Error("Login form not found. Is the Keycloak realm 'maigha' imported?");
    const action = match[1].replaceAll("&amp;", "&");
    const post = await this.fetch(action, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ username, password, credentialId: "" }).toString(),
    });
    let next = post.headers.get("location");
    for (let i = 0; i < 6 && next; i++) {
      if (next.startsWith(`${IAM}/auth/callback`)) {
        const cb = await this.fetch(next);
        if (cb.status !== 302) throw new Error(`Callback failed with ${cb.status}`);
        break;
      }
      const res = await this.fetch(next);
      next = res.headers.get("location");
    }
    const session = await this.json("GET", "/auth/session");
    if (!session.body?.authenticated) throw new Error(`Login failed for ${email}`);
    this.csrf = session.body.csrfToken;
    this.user = session.body.user;
    return session.body.user;
  }
  async token() {
    const res = await this.json("POST", "/api/v1/auth/token", { audience });
    if (res.status !== 200) throw new Error(`Token request failed: ${res.status} ${JSON.stringify(res.body)}`);
    return res.body.accessToken;
  }
}

async function factory(method, path, options = {}) {
  const headers = { accept: "application/json" };
  if (options.token) headers.authorization = `Bearer ${options.token}`;
  if (options.orgId) headers["x-organization-id"] = options.orgId;
  if (options.workspaceId) headers["x-workspace-id"] = options.workspaceId;
  if (options.iamProjectId) headers["x-iam-project-id"] = options.iamProjectId;
  if (options.body !== undefined) headers["content-type"] = "application/json";
  const res = await fetch(`${FACTORY}${path}`, {
    method,
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });
  const text = await res.text();
  let body = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = text;
  }
  return { status: res.status, body };
}

const alice = new Browser();
const bob = new Browser();

console.log("STEP 1: start Agent Factory independently and check health");
const health = await factory("GET", "/health");
const noAuth = await factory("GET", "/projects");
check(
  1,
  health.status === 200 && health.body?.service === "maigha-agent-factory" && noAuth.status === 401,
  "Agent Factory is healthy and rejects requests that have no IAM token",
);

console.log("STEP 2: authenticate alice through IAM (Keycloak) and get a product access token");
await alice.login("alice@example.com");
const aliceToken = await alice.token();
const orgRes = await alice.json("POST", "/api/v1/organizations", { name: `Phase2 Org ${suffix}` });
const orgId = orgRes.body.organization.id;
const wsRes = await alice.json("POST", `/api/v1/organizations/${orgId}/workspaces`, { name: "Workspace P2" });
const wsId = wsRes.body.workspace.id;
const iamP1Res = await alice.json("POST", `/api/v1/organizations/${orgId}/projects`, {
  workspaceId: wsId,
  name: "IAM Project P1",
  key: "P2P1",
  classification: "internal",
});
const iamP2Res = await alice.json("POST", `/api/v1/organizations/${orgId}/projects`, {
  workspaceId: wsId,
  name: "IAM Project P2",
  key: "P2P2",
  classification: "confidential",
});
const iamP1 = iamP1Res.body.project.id;
const iamP2 = iamP2Res.body.project.id;
check(2, !!aliceToken && !!orgId && !!wsId && !!iamP1 && !!iamP2, "alice has an IAM access token, organization, workspace, and two IAM projects");

console.log("STEP 3: create Agent Factory projects in organization and project context");
const p1Res = await factory("POST", "/projects", {
  token: aliceToken,
  orgId,
  workspaceId: wsId,
  iamProjectId: iamP1,
  body: { name: "Factory Project P1", description: "Allowed project for the release agent." },
});
const p2Res = await factory("POST", "/projects", {
  token: aliceToken,
  orgId,
  workspaceId: wsId,
  iamProjectId: iamP2,
  body: { name: "Factory Project P2", description: "Confidential project." },
});
const afP1 = p1Res.body.id;
const afP2 = p2Res.body.id;
check(
  3,
  p1Res.status === 201 && p2Res.status === 201 && p1Res.body.organizationId === orgId && p1Res.body.workspaceId === wsId && p1Res.body.iamProjectId === iamP1,
  "Agent Factory projects store organization, workspace, and IAM project context",
);

console.log("STEP 4: provision and configure a scoped agent identity");
const agentsRes = await factory("GET", "/agents", { token: aliceToken, orgId });
const defaults = agentsRes.body.agents ?? [];
const createRes = await factory("POST", "/agents", {
  token: aliceToken,
  orgId,
  body: {
    name: "Release Architect",
    agentType: "architect",
    description: "Architecture agent for project P1 only.",
    allowedProjectIds: [afP1],
    serviceIdentityId: "svc-release-architect",
  },
});
const agent = createRes.body.agent;
const patchRes = await factory("PATCH", `/agents/${agent.id}`, {
  token: aliceToken,
  orgId,
  body: { description: "Architecture agent for project P1 only (configured)." },
});
check(
  4,
  agentsRes.status === 200 && defaults.length === 4 && createRes.status === 201 && patchRes.status === 200 && agent.serviceIdentityId === "svc-release-architect",
  "default agents seeded, scoped agent created with service identity svc-release-architect, and configuration updated",
);

console.log("STEP 5: invite bob and scope his IAM role to IAM project P1");
const inviteRes = await alice.json("POST", `/api/v1/organizations/${orgId}/invitations`, {
  email: "bob@example.com",
  roleKey: "developer",
  scopeType: "project",
  scopeId: iamP1,
});
await bob.login("bob@example.com");
const acceptRes = await bob.json("POST", "/api/v1/invitations/accept", { token: inviteRes.body.inviteToken });
const bobToken = await bob.token();
const bobUser = bob.user;
check(5, acceptRes.status === 200 && !!bobToken, "bob accepted the project-scoped developer invitation");

console.log("STEP 6: bob executes the scoped agent on project P1 (permitted)");
const bobExec = await factory("POST", `/agents/${agent.id}/execute`, {
  token: bobToken,
  orgId,
  body: { projectId: afP1, input: "Design a small task tracking web application." },
});
const bobExecution = bobExec.body?.execution;
check(
  6,
  bobExec.status === 201 && bobExecution?.status === "succeeded" && bobExecution.initiatingUserId === bobUser.id && bobExecution.serviceIdentityId === "svc-release-architect" && bobExecution.organizationId === orgId,
  "bob ran a real architect execution on P1 with the agent identity and execution record",
);

console.log("STEP 7: execution permissions and scope are enforced");
const aliceExecP1 = await factory("POST", `/agents/${agent.id}/execute`, {
  token: aliceToken,
  orgId,
  body: { projectId: afP1, input: "Draft a REST API plan for the task tracker." },
});
const bobP2 = await factory("POST", `/agents/${agent.id}/execute`, {
  token: bobToken,
  orgId,
  body: { projectId: afP2, input: "Try the confidential project." },
});
const aliceP2 = await factory("POST", `/agents/${agent.id}/execute`, {
  token: aliceToken,
  orgId,
  body: { projectId: afP2, input: "Try the confidential project as owner." },
});
const weakAgentRes = await factory("POST", "/agents", {
  token: aliceToken,
  orgId,
  body: { name: "Read-only Architect", agentType: "architect", permissions: ["project:read"], allowedProjectIds: [afP1] },
});
const weakExec = await factory("POST", `/agents/${weakAgentRes.body.agent.id}/execute`, {
  token: aliceToken,
  orgId,
  body: { projectId: afP1, input: "Run with too few permissions." },
});
check(
  7,
  aliceExecP1.status === 201 &&
    bobP2.status === 403 &&
    bobP2.body?.error === "permission_denied" &&
    aliceP2.status === 403 &&
    aliceP2.body?.error === "agent_scope_denied" &&
    weakExec.status === 403 &&
    weakExec.body?.error === "agent_permission_denied",
  "bob is denied on P2 by IAM, the agent scope denies P2 even for the owner, and missing agent permissions are denied",
);

console.log("STEP 8: execution history and result retrieval");
const historyRes = await factory("GET", `/agents/${agent.id}/executions`, { token: aliceToken, orgId });
const singleRes = await factory("GET", `/executions/${bobExecution.executionId}`, { token: aliceToken, orgId });
const history = historyRes.body?.executions ?? [];
check(
  8,
  historyRes.status === 200 && history.length >= 2 && singleRes.status === 200 && singleRes.body.execution.initiatingUserId === bobUser.id && Array.isArray(history[0].result?.outputArtifacts),
  "execution history lists both runs, and the stored result is retrievable with its identity",
);

console.log("STEP 9: execution audit records");
const bobAudit = await factory("GET", "/audit-events", { token: bobToken, orgId });
const aliceAudit = await factory("GET", "/audit-events?limit=200", { token: aliceToken, orgId });
const events = aliceAudit.body?.events ?? [];
const actions = new Set(events.map((event) => event.action));
const completedOk = events.filter((event) => event.action === "agent.execution.completed" && event.outcome === "succeeded");
const deniedOk = events.filter((event) => event.outcome === "denied");
check(
  9,
  bobAudit.status === 403 &&
    aliceAudit.status === 200 &&
    ["project.created", "agent.created", "agent.configured", "agent.execution.started", "agent.execution.completed"].every((action) => actions.has(action)) &&
    completedOk.length >= 2 &&
    deniedOk.some((event) => event.detail?.reason === "agent_scope_denied") &&
    deniedOk.some((event) => event.detail?.reason === "agent_permission_denied"),
  "audit log has creation, configuration, execution, and denied records; bob cannot read the audit log",
);

console.log("STEP 10: revoke bob in IAM and confirm immediate denial");
const revokeRes = await alice.json("DELETE", `/api/v1/organizations/${orgId}/members/${bobUser.id}`);
const bobAfter = await factory("POST", `/agents/${agent.id}/execute`, {
  token: bobToken,
  orgId,
  body: { projectId: afP1, input: "Run after revocation." },
});
check(
  10,
  revokeRes.status === 200 && bobAfter.status === 401 && bobAfter.body?.error === "session_revoked",
  "bob's access token is denied immediately after IAM revoked his membership",
);

console.log(`\nOrganization: ${orgId}`);
console.log(`Agent: ${agent.id}`);
console.log(failures === 0 ? "\nRESULT: PASS" : `\nRESULT: FAIL (${failures} checks failed)`);
process.exit(failures === 0 ? 0 : 1);
