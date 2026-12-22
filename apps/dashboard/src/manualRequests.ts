import { apiFetch } from "./auth";
export type ManualMethod = "GET" | "POST" | "PATCH";

export type ManualNeed = "none" | "project" | "task" | "workflow";

export interface ManualRequestContext {
  projectId: string;
  taskId: string;
  workflowId: string;
  projectName: string;
  projectDescription: string;
  taskTitle: string;
  taskDescription: string;
  taskStatus: string;
  requirement: string;
  githubOwner: string;
  githubName: string;
  githubPrivate: boolean;
  prompt: string;
  advanceState: string;
  queueAll: boolean;
}

export interface ManualAction {
  id: string;
  label: string;
  group: string;
  method: ManualMethod;
  needs: ManualNeed;
  write: boolean;
}

export interface ManualRequest {
  method: ManualMethod;
  path: string;
  body?: unknown;
}

export interface ManualResponse {
  status: number;
  ok: boolean;
  body: unknown;
}

const actions: ManualAction[] = [
  { id: "health", label: "Read health", group: "Factory", method: "GET", needs: "none", write: false },
  { id: "settings", label: "Read settings", group: "Factory", method: "GET", needs: "none", write: false },
  { id: "llm-status", label: "Read model status", group: "Factory", method: "GET", needs: "none", write: false },
  { id: "agents", label: "Read agents", group: "Factory", method: "GET", needs: "none", write: false },
  { id: "agent-resources", label: "Read agent resources", group: "Factory", method: "GET", needs: "none", write: false },
  { id: "agent-performance", label: "Read agent performance", group: "Factory", method: "GET", needs: "none", write: false },
  { id: "usage", label: "Read usage", group: "Factory", method: "GET", needs: "none", write: false },
  { id: "usage-events", label: "Read usage events", group: "Factory", method: "GET", needs: "none", write: false },
  { id: "workspaces", label: "Read workspaces", group: "Factory", method: "GET", needs: "none", write: false },
  { id: "projects", label: "Read projects", group: "Factory", method: "GET", needs: "none", write: false },
  { id: "github-status", label: "Read GitHub status", group: "Factory", method: "GET", needs: "none", write: false },
  { id: "github-repositories", label: "Read GitHub repositories", group: "Factory", method: "GET", needs: "none", write: false },
  { id: "concurrency", label: "Read workflow concurrency", group: "Factory", method: "GET", needs: "none", write: false },
  { id: "executions", label: "Read running workflows", group: "Factory", method: "GET", needs: "none", write: false },
  { id: "queue", label: "Read workflow queue", group: "Factory", method: "GET", needs: "none", write: false },
  { id: "recovery-list", label: "Read workflows needing recovery", group: "Factory", method: "GET", needs: "none", write: false },
  { id: "llm-complete", label: "Complete a model prompt", group: "Factory", method: "POST", needs: "none", write: true },
  { id: "create-project", label: "Create project", group: "Factory", method: "POST", needs: "none", write: true },
  { id: "process-queue", label: "Process workflow queue", group: "Factory", method: "POST", needs: "none", write: true },
  { id: "project-detail", label: "Read project", group: "Project", method: "GET", needs: "project", write: false },
  { id: "project-tasks", label: "Read project tasks", group: "Project", method: "GET", needs: "project", write: false },
  { id: "project-workspaces", label: "Read project workspaces", group: "Project", method: "GET", needs: "project", write: false },
  { id: "project-usage", label: "Read project usage", group: "Project", method: "GET", needs: "project", write: false },
  { id: "project-performance", label: "Read project performance", group: "Project", method: "GET", needs: "project", write: false },
  { id: "project-github", label: "Read linked repository", group: "Project", method: "GET", needs: "project", write: false },
  { id: "project-history", label: "Read project deployment history", group: "Project", method: "GET", needs: "project", write: false },
  { id: "create-task", label: "Create task", group: "Project", method: "POST", needs: "project", write: true },
  { id: "submit-requirement", label: "Submit requirement", group: "Project", method: "POST", needs: "project", write: true },
  { id: "link-github", label: "Link GitHub repository", group: "Project", method: "POST", needs: "project", write: true },
  { id: "create-github", label: "Create GitHub repository", group: "Project", method: "POST", needs: "project", write: true },
  { id: "update-task", label: "Update task status", group: "Task", method: "PATCH", needs: "task", write: true },
  { id: "task-workflow", label: "Read task workflow", group: "Task", method: "GET", needs: "task", write: false },
  { id: "architect-read", label: "Read architecture runs", group: "Task", method: "GET", needs: "task", write: false },
  { id: "workspace-read", label: "Read workspace", group: "Task", method: "GET", needs: "task", write: false },
  { id: "qa-read", label: "Read QA plan", group: "Task", method: "GET", needs: "task", write: false },
  { id: "qa-execute-read", label: "Read QA execution", group: "Task", method: "GET", needs: "task", write: false },
  { id: "qa-report-read", label: "Read QA report", group: "Task", method: "GET", needs: "task", write: false },
  { id: "qa-defects-read", label: "Read QA defects", group: "Task", method: "GET", needs: "task", write: false },
  { id: "qa-repair-read", label: "Read QA repair", group: "Task", method: "GET", needs: "task", write: false },
  { id: "devops-read", label: "Read DevOps runs", group: "Task", method: "GET", needs: "task", write: false },
  { id: "docker-build-read", label: "Read Docker builds", group: "Task", method: "GET", needs: "task", write: false },
  { id: "docker-start-read", label: "Read container starts", group: "Task", method: "GET", needs: "task", write: false },
  { id: "compose-start-read", label: "Read Compose starts", group: "Task", method: "GET", needs: "task", write: false },
  { id: "docker-health-read", label: "Read container health", group: "Task", method: "GET", needs: "task", write: false },
  { id: "docker-logs-read", label: "Read container logs", group: "Task", method: "GET", needs: "task", write: false },
  { id: "docker-push-read", label: "Read registry push", group: "Task", method: "GET", needs: "task", write: false },
  { id: "staging-read", label: "Read staging deployment", group: "Task", method: "GET", needs: "task", write: false },
  { id: "staging-verify-read", label: "Read staging verification", group: "Task", method: "GET", needs: "task", write: false },
  { id: "task-history", label: "Read task deployment history", group: "Task", method: "GET", needs: "task", write: false },
  { id: "github-branch-read", label: "Read published branch", group: "Task", method: "GET", needs: "task", write: false },
  { id: "github-pull-read", label: "Read pull request", group: "Task", method: "GET", needs: "task", write: false },
  { id: "task-usage", label: "Read task usage", group: "Task", method: "GET", needs: "task", write: false },
  { id: "task-performance", label: "Read task performance", group: "Task", method: "GET", needs: "task", write: false },
  { id: "create-workflow", label: "Create workflow", group: "Task", method: "POST", needs: "task", write: true },
  { id: "architect-run", label: "Run Architect Agent", group: "Task", method: "POST", needs: "task", write: true },
  { id: "developer-run", label: "Run Developer Agent", group: "Task", method: "POST", needs: "task", write: true },
  { id: "run-application", label: "Run generated application", group: "Task", method: "POST", needs: "task", write: true },
  { id: "qa-run", label: "Run QA Agent", group: "Task", method: "POST", needs: "task", write: true },
  { id: "qa-execute", label: "Execute QA plan", group: "Task", method: "POST", needs: "task", write: true },
  { id: "qa-report", label: "Create QA report", group: "Task", method: "POST", needs: "task", write: true },
  { id: "qa-defects", label: "Return QA defects", group: "Task", method: "POST", needs: "task", write: true },
  { id: "qa-repair", label: "Run QA repair cycles", group: "Task", method: "POST", needs: "task", write: true },
  { id: "devops-run", label: "Run DevOps Agent", group: "Task", method: "POST", needs: "task", write: true },
  { id: "docker-build", label: "Build Docker image", group: "Task", method: "POST", needs: "task", write: true },
  { id: "docker-start", label: "Start container", group: "Task", method: "POST", needs: "task", write: true },
  { id: "compose-start", label: "Start with Docker Compose", group: "Task", method: "POST", needs: "task", write: true },
  { id: "docker-health", label: "Check container health", group: "Task", method: "POST", needs: "task", write: true },
  { id: "docker-logs", label: "Capture container logs", group: "Task", method: "POST", needs: "task", write: true },
  { id: "docker-push", label: "Push Docker image", group: "Task", method: "POST", needs: "task", write: true },
  { id: "staging-deploy", label: "Deploy to staging", group: "Task", method: "POST", needs: "task", write: true },
  { id: "staging-verify", label: "Verify staging deployment", group: "Task", method: "POST", needs: "task", write: true },
  { id: "github-branch", label: "Publish feature branch", group: "Task", method: "POST", needs: "task", write: true },
  { id: "github-pull", label: "Open pull request", group: "Task", method: "POST", needs: "task", write: true },
  { id: "workflow-read", label: "Read workflow", group: "Workflow", method: "GET", needs: "workflow", write: false },
  { id: "workflow-dependencies", label: "Read workflow dependencies", group: "Workflow", method: "GET", needs: "workflow", write: false },
  { id: "workflow-history", label: "Read workflow history", group: "Workflow", method: "GET", needs: "workflow", write: false },
  { id: "workflow-timeout", label: "Read workflow timeout", group: "Workflow", method: "GET", needs: "workflow", write: false },
  { id: "workflow-approval", label: "Read workflow approval", group: "Workflow", method: "GET", needs: "workflow", write: false },
  { id: "workflow-recovery", label: "Read workflow recovery", group: "Workflow", method: "GET", needs: "workflow", write: false },
  { id: "workflow-advance", label: "Advance workflow", group: "Workflow", method: "POST", needs: "workflow", write: true },
  { id: "workflow-retry", label: "Retry workflow", group: "Workflow", method: "POST", needs: "workflow", write: true },
  { id: "workflow-recover", label: "Recover workflow", group: "Workflow", method: "POST", needs: "workflow", write: true },
  { id: "workflow-approve", label: "Approve workflow", group: "Workflow", method: "POST", needs: "workflow", write: true },
  { id: "workflow-reject", label: "Reject workflow", group: "Workflow", method: "POST", needs: "workflow", write: true },
  { id: "workflow-execute", label: "Execute workflow", group: "Workflow", method: "POST", needs: "workflow", write: true },
  { id: "workflows-execute", label: "Execute selected workflows", group: "Workflow", method: "POST", needs: "workflow", write: true },
  { id: "queue-workflow", label: "Queue workflow", group: "Workflow", method: "POST", needs: "workflow", write: true },
];

export function listManualActions(): ManualAction[] {
  return actions;
}

export function emptyManualContext(): ManualRequestContext {
  return {
    projectId: "",
    taskId: "",
    workflowId: "",
    projectName: "",
    projectDescription: "",
    taskTitle: "",
    taskDescription: "",
    taskStatus: "pending",
    requirement: "",
    githubOwner: "MaighaInc",
    githubName: "",
    githubPrivate: true,
    prompt: "",
    advanceState: "",
    queueAll: false,
  };
}

function requireValue(value: string, message: string): string {
  if (value.trim() === "") {
    throw new Error(message);
  }
  return value.trim();
}

function encode(value: string): string {
  return encodeURIComponent(value);
}

function taskPath(context: ManualRequestContext, suffix: string): string {
  const projectId = requireValue(context.projectId, "Select a project first.");
  const taskId = requireValue(context.taskId, "Select a task first.");
  return `/api/projects/${encode(projectId)}/tasks/${encode(taskId)}${suffix}`;
}

function projectPath(context: ManualRequestContext, suffix: string): string {
  const projectId = requireValue(context.projectId, "Select a project first.");
  return `/api/projects/${encode(projectId)}${suffix}`;
}

function workflowPath(context: ManualRequestContext, suffix: string): string {
  const workflowId = requireValue(context.workflowId, "A workflow is required.");
  return `/api/workflows/${encode(workflowId)}${suffix}`;
}

export function buildManualRequest(actionId: string, context: ManualRequestContext): ManualRequest {
  const action = actions.find((item) => item.id === actionId);
  if (!action) {
    throw new Error("Unknown manual request.");
  }

  switch (actionId) {
    case "health":
      return { method: "GET", path: "/api/health" };
    case "settings":
      return { method: "GET", path: "/api/settings" };
    case "llm-status":
      return { method: "GET", path: "/api/llm/status" };
    case "agents":
      return { method: "GET", path: "/api/agents" };
    case "agent-resources":
      return { method: "GET", path: "/api/agents/resources" };
    case "agent-performance":
      return { method: "GET", path: "/api/agents/performance" };
    case "usage":
      return { method: "GET", path: "/api/usage" };
    case "usage-events":
      return { method: "GET", path: "/api/usage/events" };
    case "workspaces":
      return { method: "GET", path: "/api/workspaces" };
    case "projects":
      return { method: "GET", path: "/api/projects" };
    case "github-status":
      return { method: "GET", path: "/api/github/status" };
    case "github-repositories":
      return { method: "GET", path: "/api/github/repositories" };
    case "concurrency":
      return { method: "GET", path: "/api/workflows/concurrency" };
    case "executions":
      return { method: "GET", path: "/api/workflows/executions" };
    case "queue":
      return { method: "GET", path: "/api/workflows/queue" };
    case "recovery-list":
      return { method: "GET", path: "/api/workflows/recovery" };
    case "llm-complete":
      return {
        method: "POST",
        path: "/api/llm/complete",
        body: { messages: [{ role: "user", content: requireValue(context.prompt, "A prompt is required.") }] },
      };
    case "create-project":
      return {
        method: "POST",
        path: "/api/projects",
        body: {
          name: requireValue(context.projectName, "A project name is required."),
          description: context.projectDescription,
        },
      };
    case "process-queue":
      return { method: "POST", path: "/api/workflows/queue/process", body: { all: context.queueAll } };
    case "project-detail":
      return { method: "GET", path: projectPath(context, "") };
    case "project-tasks":
      return { method: "GET", path: projectPath(context, "/tasks") };
    case "project-workspaces":
      return { method: "GET", path: projectPath(context, "/workspaces") };
    case "project-usage":
      return { method: "GET", path: projectPath(context, "/usage") };
    case "project-performance":
      return { method: "GET", path: projectPath(context, "/performance") };
    case "project-github":
      return { method: "GET", path: projectPath(context, "/github") };
    case "project-history":
      return { method: "GET", path: projectPath(context, "/deploy/history") };
    case "create-task":
      return {
        method: "POST",
        path: projectPath(context, "/tasks"),
        body: {
          title: requireValue(context.taskTitle, "A task title is required."),
          description: context.taskDescription,
        },
      };
    case "submit-requirement":
      return {
        method: "POST",
        path: projectPath(context, "/requirements"),
        body: { requirement: requireValue(context.requirement, "A requirement is required.") },
      };
    case "link-github":
      return {
        method: "POST",
        path: projectPath(context, "/github"),
        body: {
          owner: requireValue(context.githubOwner, "A GitHub owner is required."),
          name: requireValue(context.githubName, "A GitHub repository name is required."),
        },
      };
    case "create-github":
      return {
        method: "POST",
        path: projectPath(context, "/github/create"),
        body: {
          ...(context.githubName.trim() === "" ? {} : { name: context.githubName.trim() }),
          private: context.githubPrivate,
        },
      };
    case "update-task":
      return {
        method: "PATCH",
        path: `/api/tasks/${encode(requireValue(context.taskId, "Select a task first."))}`,
        body: { status: requireValue(context.taskStatus, "A task status is required.") },
      };
    case "task-workflow":
      return { method: "GET", path: taskPath(context, "/workflow") };
    case "architect-read":
      return { method: "GET", path: taskPath(context, "/architect") };
    case "workspace-read":
      return { method: "GET", path: taskPath(context, "/workspace") };
    case "qa-read":
      return { method: "GET", path: taskPath(context, "/qa") };
    case "qa-execute-read":
      return { method: "GET", path: taskPath(context, "/qa/execute") };
    case "qa-report-read":
      return { method: "GET", path: taskPath(context, "/qa/report") };
    case "qa-defects-read":
      return { method: "GET", path: taskPath(context, "/qa/defects") };
    case "qa-repair-read":
      return { method: "GET", path: taskPath(context, "/qa/repair") };
    case "devops-read":
      return { method: "GET", path: taskPath(context, "/devops") };
    case "docker-build-read":
      return { method: "GET", path: taskPath(context, "/docker/build") };
    case "docker-start-read":
      return { method: "GET", path: taskPath(context, "/docker/start") };
    case "compose-start-read":
      return { method: "GET", path: taskPath(context, "/docker/compose/start") };
    case "docker-health-read":
      return { method: "GET", path: taskPath(context, "/docker/health") };
    case "docker-logs-read":
      return { method: "GET", path: taskPath(context, "/docker/logs") };
    case "docker-push-read":
      return { method: "GET", path: taskPath(context, "/docker/push") };
    case "staging-read":
      return { method: "GET", path: taskPath(context, "/deploy/staging") };
    case "staging-verify-read":
      return { method: "GET", path: taskPath(context, "/deploy/staging/verify") };
    case "task-history":
      return { method: "GET", path: taskPath(context, "/deploy/history") };
    case "github-branch-read":
      return { method: "GET", path: taskPath(context, "/github/branch") };
    case "github-pull-read":
      return { method: "GET", path: taskPath(context, "/github/pull-request") };
    case "task-usage":
      return { method: "GET", path: taskPath(context, "/usage") };
    case "task-performance":
      return { method: "GET", path: taskPath(context, "/performance") };
    case "create-workflow":
      return { method: "POST", path: taskPath(context, "/workflow") };
    case "architect-run":
      return { method: "POST", path: taskPath(context, "/architect") };
    case "developer-run":
      return { method: "POST", path: taskPath(context, "/developer") };
    case "run-application":
      return { method: "POST", path: taskPath(context, "/run") };
    case "qa-run":
      return { method: "POST", path: taskPath(context, "/qa") };
    case "qa-execute":
      return { method: "POST", path: taskPath(context, "/qa/execute") };
    case "qa-report":
      return { method: "POST", path: taskPath(context, "/qa/report") };
    case "qa-defects":
      return { method: "POST", path: taskPath(context, "/qa/defects") };
    case "qa-repair":
      return { method: "POST", path: taskPath(context, "/qa/repair") };
    case "devops-run":
      return { method: "POST", path: taskPath(context, "/devops") };
    case "docker-build":
      return { method: "POST", path: taskPath(context, "/docker/build") };
    case "docker-start":
      return { method: "POST", path: taskPath(context, "/docker/start") };
    case "compose-start":
      return { method: "POST", path: taskPath(context, "/docker/compose/start") };
    case "docker-health":
      return { method: "POST", path: taskPath(context, "/docker/health") };
    case "docker-logs":
      return { method: "POST", path: taskPath(context, "/docker/logs") };
    case "docker-push":
      return { method: "POST", path: taskPath(context, "/docker/push") };
    case "staging-deploy":
      return { method: "POST", path: taskPath(context, "/deploy/staging") };
    case "staging-verify":
      return { method: "POST", path: taskPath(context, "/deploy/staging/verify") };
    case "github-branch":
      return { method: "POST", path: taskPath(context, "/github/branch") };
    case "github-pull":
      return { method: "POST", path: taskPath(context, "/github/pull-request") };
    case "workflow-read":
      return { method: "GET", path: workflowPath(context, "") };
    case "workflow-dependencies":
      return { method: "GET", path: workflowPath(context, "/dependencies") };
    case "workflow-history":
      return { method: "GET", path: workflowPath(context, "/history") };
    case "workflow-timeout":
      return { method: "GET", path: workflowPath(context, "/timeout") };
    case "workflow-approval":
      return { method: "GET", path: workflowPath(context, "/approval") };
    case "workflow-recovery":
      return { method: "GET", path: workflowPath(context, "/recovery") };
    case "workflow-advance":
      return {
        method: "POST",
        path: workflowPath(context, "/advance"),
        body: context.advanceState.trim() === "" ? {} : { state: context.advanceState.trim() },
      };
    case "workflow-retry":
      return { method: "POST", path: workflowPath(context, "/retry") };
    case "workflow-recover":
      return { method: "POST", path: workflowPath(context, "/recover") };
    case "workflow-approve":
      return { method: "POST", path: workflowPath(context, "/approve") };
    case "workflow-reject":
      return { method: "POST", path: workflowPath(context, "/reject") };
    case "workflow-execute":
      return { method: "POST", path: workflowPath(context, "/execute") };
    case "workflows-execute":
      return {
        method: "POST",
        path: "/api/workflows/execute",
        body: { workflowIds: [requireValue(context.workflowId, "A workflow is required.")] },
      };
    case "queue-workflow":
      return {
        method: "POST",
        path: "/api/workflows/queue",
        body: { workflowId: requireValue(context.workflowId, "A workflow is required.") },
      };
    default:
      throw new Error("Unknown manual request.");
  }
}

export function readableManualActions(context: ManualRequestContext): ManualAction[] {
  return actions.filter((action) => {
    if (action.write) {
      return false;
    }
    if (action.needs === "project" && context.projectId.trim() === "") {
      return false;
    }
    if (action.needs === "task" && (context.projectId.trim() === "" || context.taskId.trim() === "")) {
      return false;
    }
    if (action.needs === "workflow" && context.workflowId.trim() === "") {
      return false;
    }
    return true;
  });
}

export function assertManualPath(path: string): string {
  const trimmed = path.trim();
  if (!trimmed.startsWith("/api/") || trimmed.includes("..") || trimmed.includes("://")) {
    throw new Error("Manual requests must use a local /api path.");
  }
  return trimmed;
}

export function parseCustomBody(value: string): unknown {
  const trimmed = value.trim();
  if (trimmed === "") {
    return undefined;
  }
  return JSON.parse(trimmed) as unknown;
}

async function readResponseBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (text === "") {
    return null;
  }
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

export async function sendManualRequest(request: ManualRequest): Promise<ManualResponse> {
  const path = assertManualPath(request.path);
  const init: RequestInit = { method: request.method };
  if (request.body !== undefined) {
    init.headers = { "content-type": "application/json" };
    init.body = JSON.stringify(request.body);
  }
  const response = await apiFetch(path, init);
  return {
    status: response.status,
    ok: response.ok,
    body: await readResponseBody(response),
  };
}

export function formatManualBody(body: unknown): string {
  if (typeof body === "string") {
    return body;
  }
  return JSON.stringify(body, null, 2);
}
