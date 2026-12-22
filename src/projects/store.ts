import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { AgentRunResult } from "../agents/architect.js";
import { isWorkflowState, type WorkflowState } from "../workflow/states.js";
import { decideWorkflowRetry } from "../workflow/retries.js";
import { workflowRecoveryPlan } from "../workflow/recovery.js";
import { canRecordApproval, isWorkflowApprovalStatus, type WorkflowApprovalStatus } from "../workflow/approval.js";
import type { CreateTaskInput, TaskStatus } from "./task-validation.js";
import type { CreateProjectInput } from "./validation.js";

export interface ProjectRecord {
  id: string;
  name: string;
  description: string;
  status: "draft";
  createdAt: string;
  updatedAt: string;
}

interface ProjectRow {
  id: string;
  name: string;
  description: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface TaskRecord {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
}

interface TaskRow {
  id: string;
  project_id: string;
  title: string;
  description: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface AgentRunRecord {
  id: string;
  projectId: string;
  taskId: string;
  agentId: string;
  status: "succeeded" | "failed";
  result: AgentRunResult;
  createdAt: string;
}

export interface WorkflowRecord {
  id: string;
  projectId: string;
  taskId: string;
  state: WorkflowState;
  retryCount: number;
  humanInterventionRequired: boolean;
  stageStartedAt: string;
  timedOut: boolean;
  approvalStatus: WorkflowApprovalStatus;
  submittedBy: string;
  createdAt: string;
  updatedAt: string;
}

interface WorkflowRow {
  id: string;
  project_id: string;
  task_id: string;
  state: string;
  retry_count: number;
  human_intervention_required: number;
  stage_started_at: string | null;
  timed_out: number;
  approval_status: string | null;
  submitted_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface WorkflowHistoryAudit extends RequestAudit {
  reason: string;
}

export interface WorkflowHistoryRecord {
  id: string;
  workflowId: string;
  event: "created" | "advanced" | "retried" | "retry_limit_reached" | "timed_out" | "recovered" | "approval_requested" | "approved" | "rejected";
  fromState: string;
  toState: string;
  detail: string;
  actorSubject: string;
  actorEmail: string;
  actorRole: string;
  requestId: string;
  sourceIp: string;
  reason: string;
  createdAt: string;
}

interface WorkflowHistoryRow {
  id: string;
  workflow_id: string;
  event: string;
  from_state: string;
  to_state: string;
  detail: string;
  actor_subject: string | null;
  actor_email: string | null;
  actor_role: string | null;
  request_id: string | null;
  source_ip: string | null;
  reason: string | null;
  created_at: string;
}

interface AgentRunRow {
  id: string;
  project_id: string;
  task_id: string;
  agent_id: string;
  status: string;
  result_json: string;
  created_at: string;
}

export interface ProjectRepositoryRecord {
  projectId: string;
  owner: string;
  name: string;
  fullName: string;
  htmlUrl: string;
  defaultBranch: string;
  private: boolean;
  createdAt: string;
  updatedAt: string;
}

interface ProjectRepositoryRow {
  project_id: string;
  owner: string;
  name: string;
  full_name: string;
  html_url: string;
  default_branch: string;
  is_private: number;
  created_at: string;
  updated_at: string;
}

export interface TaskBranchRecord {
  projectId: string;
  taskId: string;
  branch: string;
  commit: string;
  remoteUrl: string;
  createdAt: string;
  updatedAt: string;
}

interface TaskBranchRow {
  project_id: string;
  task_id: string;
  branch: string;
  commit_sha: string;
  remote_url: string;
  created_at: string;
  updated_at: string;
}

export interface TaskPullRequestRecord {
  projectId: string;
  taskId: string;
  number: number;
  title: string;
  htmlUrl: string;
  state: string;
  head: string;
  base: string;
  commit: string;
  createdAt: string;
  updatedAt: string;
}

export interface RequestAudit {
  actorSubject: string;
  actorEmail: string;
  actorRole: string;
  requestId: string;
  sourceIp: string;
}

export interface DeploymentHistoryRecord {
  id: string;
  projectId: string;
  taskId: string;
  event: "registry_pushed" | "staging_deployed" | "deployment_verified";
  status: "succeeded" | "failed";
  detail: string;
  actorSubject: string;
  actorEmail: string;
  actorRole: string;
  requestId: string;
  sourceIp: string;
  createdAt: string;
}

interface DeploymentHistoryRow {
  id: string;
  project_id: string;
  task_id: string;
  event: string;
  status: string;
  detail: string;
  actor_subject: string | null;
  actor_email: string | null;
  actor_role: string | null;
  request_id: string | null;
  source_ip: string | null;
  created_at: string;
}

export interface TaskDeploymentVerificationRecord {
  projectId: string;
  taskId: string;
  containerName: string;
  hostPort: number;
  running: boolean;
  statusCode: number;
  body: string;
  greetingFound: boolean;
  healthy: boolean;
  createdAt: string;
  updatedAt: string;
}

interface TaskDeploymentVerificationRow {
  project_id: string;
  task_id: string;
  container_name: string;
  host_port: number;
  running: number;
  status_code: number;
  body: string;
  greeting_found: number;
  healthy: number;
  created_at: string;
  updated_at: string;
}

export interface TaskStagingDeploymentRecord {
  projectId: string;
  taskId: string;
  workflowId: string;
  containerName: string;
  containerId: string;
  image: string;
  hostPort: number;
  running: boolean;
  createdAt: string;
  updatedAt: string;
}

interface TaskStagingDeploymentRow {
  project_id: string;
  task_id: string;
  workflow_id: string;
  container_name: string;
  container_id: string;
  image: string;
  host_port: number;
  running: number;
  created_at: string;
  updated_at: string;
}

export interface TaskRegistryPushRecord {
  projectId: string;
  taskId: string;
  registry: string;
  sourceImage: string;
  registryImage: string;
  imageId: string;
  digest: string;
  createdAt: string;
  updatedAt: string;
}

interface TaskRegistryPushRow {
  project_id: string;
  task_id: string;
  registry: string;
  source_image: string;
  registry_image: string;
  image_id: string;
  digest: string;
  created_at: string;
  updated_at: string;
}

interface TaskPullRequestRow {
  project_id: string;
  task_id: string;
  number: number;
  title: string;
  html_url: string;
  state: string;
  head_branch: string;
  base_branch: string;
  commit_sha: string;
  created_at: string;
  updated_at: string;
}

export interface LlmUsageEvent {
  id: string;
  projectId: string | null;
  taskId: string | null;
  agentId: string | null;
  provider: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  estimated: boolean;
  estimatedCostUsd: number;
  createdAt: string;
}

export interface LlmUsageFilter {
  projectId?: string;
  taskId?: string;
  agentId?: string;
}

export interface LlmUsageSummary {
  requestCount: number;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  estimatedCostUsd: number;
}

export interface LlmUsageInput {
  projectId: string | null;
  taskId: string | null;
  agentId: string | null;
  provider: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  estimated: boolean;
  estimatedCostUsd: number;
}

interface LlmUsageRow {
  id: string;
  project_id: string | null;
  task_id: string | null;
  agent_id: string | null;
  provider: string;
  model: string;
  input_tokens: number;
  output_tokens: number;
  total_tokens: number;
  estimated: number;
  estimated_cost_usd: number;
  created_at: string;
}

export interface AgentResourceAllocation {
  id: string;
  agentId: string;
  projectId: string;
  taskId: string;
  startedAt: string;
}

interface AgentResourceRow {
  id: string;
  agent_id: string;
  project_id: string;
  task_id: string;
  started_at: string;
}

export type WorkflowQueueStatus = "queued" | "running" | "completed" | "failed";

export interface WorkflowQueueRecord {
  id: string;
  workflowId: string;
  projectId: string;
  taskId: string;
  status: WorkflowQueueStatus;
  resultStatus: string | null;
  error: string | null;
  createdAt: string;
  updatedAt: string;
  startedAt: string | null;
  finishedAt: string | null;
}

interface WorkflowQueueRow {
  id: string;
  workflow_id: string;
  project_id: string;
  task_id: string;
  status: string;
  result_status: string | null;
  error: string | null;
  created_at: string;
  updated_at: string;
  started_at: string | null;
  finished_at: string | null;
}

export interface ProjectStore {
  createProject(input: CreateProjectInput): ProjectRecord;
  listProjects(): ProjectRecord[];
  getProject(id: string): ProjectRecord | undefined;
  createTask(projectId: string, input: CreateTaskInput): TaskRecord | undefined;
  listTasks(projectId: string): TaskRecord[];
  getTask(id: string): TaskRecord | undefined;
  updateTaskStatus(id: string, status: TaskStatus): TaskRecord | undefined;
  saveAgentRun(projectId: string, taskId: string, result: AgentRunResult): AgentRunRecord;
  listAgentRuns(taskId: string): AgentRunRecord[];
  listAllAgentRuns(): AgentRunRecord[];
  getAgentRun(id: string): AgentRunRecord | undefined;
  createWorkflow(
    projectId: string,
    taskId: string,
    submittedBy?: string,
    audit?: Partial<RequestAudit>,
  ): { workflow: WorkflowRecord; created: boolean } | undefined;
  getWorkflowForTask(taskId: string): WorkflowRecord | undefined;
  getWorkflow(id: string): WorkflowRecord | undefined;
  updateWorkflowState(id: string, state: WorkflowState, audit?: Partial<RequestAudit>): WorkflowRecord | undefined;
  recordWorkflowRetry(
    id: string,
    audit?: Partial<RequestAudit>,
  ): { workflow: WorkflowRecord; allowed: boolean } | undefined;
  markWorkflowTimedOut(id: string, audit?: Partial<RequestAudit>): WorkflowRecord | undefined;
  listWorkflowHistory(workflowId: string): WorkflowHistoryRecord[];
  listWorkflowsNeedingRecovery(): WorkflowRecord[];
  recoverWorkflow(
    id: string,
    audit?: Partial<RequestAudit>,
  ): {
    workflow: WorkflowRecord;
    recovered: boolean;
    action: "restore" | "resume" | "none";
    reason: "completed" | "timed_out" | "human_intervention" | "stored_state";
  } | undefined;
  recordWorkflowApproval(
    id: string,
    decision: "approved" | "rejected",
    audit?: Partial<WorkflowHistoryAudit>,
  ): {
    workflow: WorkflowRecord;
    allowed: boolean;
  } | undefined;
  linkProjectRepository(
    projectId: string,
    repository: Omit<ProjectRepositoryRecord, "projectId" | "createdAt" | "updatedAt">,
  ): ProjectRepositoryRecord | undefined;
  getProjectRepository(projectId: string): ProjectRepositoryRecord | undefined;
  saveTaskBranch(
    projectId: string,
    taskId: string,
    branch: Omit<TaskBranchRecord, "projectId" | "taskId" | "createdAt" | "updatedAt">,
  ): TaskBranchRecord | undefined;
  getTaskBranch(taskId: string): TaskBranchRecord | undefined;
  saveTaskPullRequest(
    projectId: string,
    taskId: string,
    pullRequest: Omit<TaskPullRequestRecord, "projectId" | "taskId" | "createdAt" | "updatedAt">,
  ): TaskPullRequestRecord | undefined;
  getTaskPullRequest(taskId: string): TaskPullRequestRecord | undefined;
  saveTaskRegistryPush(
    projectId: string,
    taskId: string,
    push: Omit<TaskRegistryPushRecord, "projectId" | "taskId" | "createdAt" | "updatedAt">,
    audit?: Partial<RequestAudit>,
  ): TaskRegistryPushRecord | undefined;
  getTaskRegistryPush(taskId: string): TaskRegistryPushRecord | undefined;
  saveTaskStagingDeployment(
    projectId: string,
    taskId: string,
    deployment: Omit<TaskStagingDeploymentRecord, "projectId" | "taskId" | "createdAt" | "updatedAt">,
    audit?: Partial<RequestAudit>,
  ): TaskStagingDeploymentRecord | undefined;
  getTaskStagingDeployment(taskId: string): TaskStagingDeploymentRecord | undefined;
  saveTaskDeploymentVerification(
    projectId: string,
    taskId: string,
    verification: Omit<TaskDeploymentVerificationRecord, "projectId" | "taskId" | "createdAt" | "updatedAt">,
    audit?: Partial<RequestAudit>,
  ): TaskDeploymentVerificationRecord | undefined;
  getTaskDeploymentVerification(taskId: string): TaskDeploymentVerificationRecord | undefined;
  listTaskDeploymentHistory(taskId: string): DeploymentHistoryRecord[];
  listProjectDeploymentHistory(projectId: string): DeploymentHistoryRecord[];
  allocateAgentResource(agentId: string, projectId: string, taskId: string): AgentResourceAllocation;
  releaseAgentResource(id: string): void;
  listActiveAgentResources(): AgentResourceAllocation[];
  countCompletedAgentResources(agentId: string): number;
  recordLlmUsage(input: LlmUsageInput): LlmUsageEvent;
  listLlmUsage(filter?: LlmUsageFilter): LlmUsageEvent[];
  summarizeLlmUsage(filter?: LlmUsageFilter): LlmUsageSummary;
  enqueueWorkflow(workflowId: string): WorkflowQueueRecord | "missing" | "active";
  listWorkflowQueue(): WorkflowQueueRecord[];
  getWorkflowQueueItem(id: string): WorkflowQueueRecord | undefined;
  getNextQueuedWorkflow(): WorkflowQueueRecord | undefined;
  hasRunningWorkflowQueueItem(): boolean;
  markWorkflowQueueRunning(id: string): WorkflowQueueRecord | undefined;
  markWorkflowQueueQueued(id: string): WorkflowQueueRecord | undefined;
  finishWorkflowQueueItem(
    id: string,
    status: "completed" | "failed",
    resultStatus: string | null,
    error: string | null,
  ): WorkflowQueueRecord | undefined;
  close(): void;
}

function mapWorkflow(row: WorkflowRow): WorkflowRecord {
  return {
    id: row.id,
    projectId: row.project_id,
    taskId: row.task_id,
    state: isWorkflowState(row.state) ? row.state : "TASK_CREATED",
    retryCount: row.retry_count ?? 0,
    humanInterventionRequired: row.human_intervention_required === 1,
    stageStartedAt: row.stage_started_at && row.stage_started_at !== "" ? row.stage_started_at : row.updated_at,
    timedOut: row.timed_out === 1,
    approvalStatus: row.approval_status && isWorkflowApprovalStatus(row.approval_status) ? row.approval_status : "none",
    submittedBy: row.submitted_by ?? "",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapAgentRun(row: AgentRunRow): AgentRunRecord {
  return {
    id: row.id,
    projectId: row.project_id,
    taskId: row.task_id,
    agentId: row.agent_id,
    status: row.status === "failed" ? "failed" : "succeeded",
    result: JSON.parse(row.result_json) as AgentRunResult,
    createdAt: row.created_at,
  };
}

function mapProject(row: ProjectRow): ProjectRecord {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    status: "draft",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapTask(row: TaskRow): TaskRecord {
  return {
    id: row.id,
    projectId: row.project_id,
    title: row.title,
    description: row.description,
    status: row.status as TaskStatus,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function openProjectStore(databasePath: string): ProjectStore {
  if (databasePath !== ":memory:") {
    mkdirSync(dirname(databasePath), { recursive: true });
  }

  const database = new DatabaseSync(databasePath);
  database.exec(`
    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS workflow_queue (
      id TEXT PRIMARY KEY,
      workflow_id TEXT NOT NULL,
      project_id TEXT NOT NULL,
      task_id TEXT NOT NULL,
      status TEXT NOT NULL,
      result_status TEXT,
      error TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      started_at TEXT,
      finished_at TEXT
    );

    CREATE TABLE IF NOT EXISTS llm_usage_events (
      id TEXT PRIMARY KEY,
      project_id TEXT,
      task_id TEXT,
      agent_id TEXT,
      provider TEXT NOT NULL,
      model TEXT NOT NULL,
      input_tokens INTEGER NOT NULL,
      output_tokens INTEGER NOT NULL,
      total_tokens INTEGER NOT NULL,
      estimated INTEGER NOT NULL,
      estimated_cost_usd REAL NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS agent_resource_allocations (
      id TEXT PRIMARY KEY,
      agent_id TEXT NOT NULL,
      project_id TEXT NOT NULL,
      task_id TEXT NOT NULL,
      started_at TEXT NOT NULL,
      released_at TEXT
    );

    CREATE TABLE IF NOT EXISTS agent_runs (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      task_id TEXT NOT NULL,
      agent_id TEXT NOT NULL,
      status TEXT NOT NULL,
      result_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS workflows (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      task_id TEXT NOT NULL UNIQUE,
      state TEXT NOT NULL,
      retry_count INTEGER NOT NULL DEFAULT 0,
      human_intervention_required INTEGER NOT NULL DEFAULT 0,
      stage_started_at TEXT NOT NULL DEFAULT '',
      timed_out INTEGER NOT NULL DEFAULT 0,
      approval_status TEXT NOT NULL DEFAULT 'none',
      submitted_by TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS workflow_history (
      id TEXT PRIMARY KEY,
      workflow_id TEXT NOT NULL,
      event TEXT NOT NULL,
      from_state TEXT NOT NULL,
      to_state TEXT NOT NULL,
      detail TEXT NOT NULL,
      actor_subject TEXT NOT NULL DEFAULT '',
      actor_email TEXT NOT NULL DEFAULT '',
      actor_role TEXT NOT NULL DEFAULT '',
      request_id TEXT NOT NULL DEFAULT '',
      source_ip TEXT NOT NULL DEFAULT '',
      reason TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS deployment_history (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      task_id TEXT NOT NULL,
      event TEXT NOT NULL,
      status TEXT NOT NULL,
      detail TEXT NOT NULL,
      actor_subject TEXT NOT NULL DEFAULT '',
      actor_email TEXT NOT NULL DEFAULT '',
      actor_role TEXT NOT NULL DEFAULT '',
      request_id TEXT NOT NULL DEFAULT '',
      source_ip TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS task_deployment_verifications (
      task_id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      container_name TEXT NOT NULL,
      host_port INTEGER NOT NULL,
      running INTEGER NOT NULL,
      status_code INTEGER NOT NULL,
      body TEXT NOT NULL,
      greeting_found INTEGER NOT NULL,
      healthy INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS task_staging_deployments (
      task_id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      workflow_id TEXT NOT NULL,
      container_name TEXT NOT NULL,
      container_id TEXT NOT NULL,
      image TEXT NOT NULL,
      host_port INTEGER NOT NULL,
      running INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS task_registry_pushes (
      task_id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      registry TEXT NOT NULL,
      source_image TEXT NOT NULL,
      registry_image TEXT NOT NULL,
      image_id TEXT NOT NULL,
      digest TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS task_pull_requests (
      task_id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      number INTEGER NOT NULL,
      title TEXT NOT NULL,
      html_url TEXT NOT NULL,
      state TEXT NOT NULL,
      head_branch TEXT NOT NULL,
      base_branch TEXT NOT NULL,
      commit_sha TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS task_branches (
      task_id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      branch TEXT NOT NULL,
      commit_sha TEXT NOT NULL,
      remote_url TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS project_repositories (
      project_id TEXT PRIMARY KEY,
      owner TEXT NOT NULL,
      name TEXT NOT NULL,
      full_name TEXT NOT NULL,
      html_url TEXT NOT NULL,
      default_branch TEXT NOT NULL,
      is_private INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  database.exec(`
    UPDATE agent_resource_allocations
    SET released_at = started_at
    WHERE released_at IS NULL
  `);
  database.exec(`
    UPDATE workflow_queue
    SET status = 'queued', started_at = NULL, updated_at = created_at
    WHERE status = 'running'
  `);

  const insertProject = database.prepare(`
    INSERT INTO projects (id, name, description, status, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const selectProjects = database.prepare(`
    SELECT id, name, description, status, created_at, updated_at
    FROM projects
    ORDER BY created_at DESC, id DESC
  `);
  const selectProject = database.prepare(`
    SELECT id, name, description, status, created_at, updated_at
    FROM projects
    WHERE id = ?
  `);
  const insertTask = database.prepare(`
    INSERT INTO tasks (id, project_id, title, description, status, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const selectTasks = database.prepare(`
    SELECT id, project_id, title, description, status, created_at, updated_at
    FROM tasks
    WHERE project_id = ?
    ORDER BY created_at ASC, id ASC
  `);
  const selectTask = database.prepare(`
    SELECT id, project_id, title, description, status, created_at, updated_at
    FROM tasks
    WHERE id = ?
  `);
  const updateTask = database.prepare(`
    UPDATE tasks
    SET status = ?, updated_at = ?
    WHERE id = ?
  `);
  const insertAgentRun = database.prepare(`
    INSERT INTO agent_runs (id, project_id, task_id, agent_id, status, result_json, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const selectAgentRuns = database.prepare(`
    SELECT id, project_id, task_id, agent_id, status, result_json, created_at
    FROM agent_runs
    WHERE task_id = ?
    ORDER BY created_at ASC, id ASC
  `);
  const selectAgentRun = database.prepare(`
    SELECT id, project_id, task_id, agent_id, status, result_json, created_at
    FROM agent_runs
    WHERE id = ?
  `);
  const selectAllAgentRuns = database.prepare(`
    SELECT id, project_id, task_id, agent_id, status, result_json, created_at
    FROM agent_runs
    ORDER BY created_at ASC, rowid ASC
  `);
  const workflowColumns = database.prepare("PRAGMA table_info(workflows)").all() as Array<{ name: string }>;
  if (!workflowColumns.some((column) => column.name === "retry_count")) {
    database.exec("ALTER TABLE workflows ADD COLUMN retry_count INTEGER NOT NULL DEFAULT 0");
  }
  if (!workflowColumns.some((column) => column.name === "human_intervention_required")) {
    database.exec("ALTER TABLE workflows ADD COLUMN human_intervention_required INTEGER NOT NULL DEFAULT 0");
  }
  if (!workflowColumns.some((column) => column.name === "stage_started_at")) {
    database.exec("ALTER TABLE workflows ADD COLUMN stage_started_at TEXT NOT NULL DEFAULT ''");
  }
  if (!workflowColumns.some((column) => column.name === "timed_out")) {
    database.exec("ALTER TABLE workflows ADD COLUMN timed_out INTEGER NOT NULL DEFAULT 0");
  }
  if (!workflowColumns.some((column) => column.name === "approval_status")) {
    database.exec("ALTER TABLE workflows ADD COLUMN approval_status TEXT NOT NULL DEFAULT 'none'");
  }
  if (!workflowColumns.some((column) => column.name === "submitted_by")) {
    database.exec("ALTER TABLE workflows ADD COLUMN submitted_by TEXT NOT NULL DEFAULT ''");
  }
  const historyColumns = database.prepare("PRAGMA table_info(workflow_history)").all() as Array<{ name: string }>;
  const historyAuditColumns: Array<{ name: string; definition: string }> = [
    { name: "actor_subject", definition: "actor_subject TEXT NOT NULL DEFAULT ''" },
    { name: "actor_email", definition: "actor_email TEXT NOT NULL DEFAULT ''" },
    { name: "actor_role", definition: "actor_role TEXT NOT NULL DEFAULT ''" },
    { name: "request_id", definition: "request_id TEXT NOT NULL DEFAULT ''" },
    { name: "source_ip", definition: "source_ip TEXT NOT NULL DEFAULT ''" },
    { name: "reason", definition: "reason TEXT NOT NULL DEFAULT ''" },
  ];
  for (const column of historyAuditColumns) {
    if (!historyColumns.some((existing) => existing.name === column.name)) {
      database.exec(`ALTER TABLE workflow_history ADD COLUMN ${column.definition}`);
    }
  }
  const deploymentHistoryColumns = database.prepare("PRAGMA table_info(deployment_history)").all() as Array<{
    name: string;
  }>;
  for (const column of historyAuditColumns.slice(0, 5)) {
    if (!deploymentHistoryColumns.some((existing) => existing.name === column.name)) {
      database.exec(`ALTER TABLE deployment_history ADD COLUMN ${column.definition}`);
    }
  }

  const insertWorkflow = database.prepare(`
    INSERT INTO workflows (id, project_id, task_id, state, retry_count, human_intervention_required, stage_started_at, timed_out, approval_status, submitted_by, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const selectWorkflowForTask = database.prepare(`
    SELECT id, project_id, task_id, state, retry_count, human_intervention_required, stage_started_at, timed_out, approval_status, submitted_by, created_at, updated_at
    FROM workflows
    WHERE task_id = ?
  `);
  const selectWorkflow = database.prepare(`
    SELECT id, project_id, task_id, state, retry_count, human_intervention_required, stage_started_at, timed_out, approval_status, submitted_by, created_at, updated_at
    FROM workflows
    WHERE id = ?
  `);
  const updateWorkflow = database.prepare(`
    UPDATE workflows
    SET state = ?, retry_count = 0, human_intervention_required = 0, stage_started_at = ?, timed_out = 0, approval_status = ?, updated_at = ?
    WHERE id = ?
  `);
  const updateWorkflowRetry = database.prepare(`
    UPDATE workflows
    SET retry_count = ?, human_intervention_required = ?, stage_started_at = ?, timed_out = 0, updated_at = ?
    WHERE id = ?
  `);
  const updateWorkflowTimeout = database.prepare(`
    UPDATE workflows
    SET timed_out = 1, human_intervention_required = 1, updated_at = ?
    WHERE id = ?
  `);
  const insertWorkflowHistory = database.prepare(`
    INSERT INTO workflow_history (
      id, workflow_id, event, from_state, to_state, detail,
      actor_subject, actor_email, actor_role, request_id, source_ip, reason, created_at
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const selectWorkflowHistory = database.prepare(`
    SELECT id, workflow_id, event, from_state, to_state, detail,
      actor_subject, actor_email, actor_role, request_id, source_ip, reason, created_at
    FROM workflow_history
    WHERE workflow_id = ?
    ORDER BY created_at ASC, rowid ASC
  `);
  const selectWorkflowsNeedingRecovery = database.prepare(`
    SELECT id, project_id, task_id, state, retry_count, human_intervention_required, stage_started_at, timed_out, approval_status, submitted_by, created_at, updated_at
    FROM workflows
    WHERE state != 'COMPLETED' AND (timed_out = 1 OR human_intervention_required = 1)
    ORDER BY updated_at ASC, id ASC
  `);
  const updateWorkflowRecovery = database.prepare(`
    UPDATE workflows
    SET retry_count = 0, human_intervention_required = 0, stage_started_at = ?, timed_out = 0, updated_at = ?
    WHERE id = ?
  `);
  const updateWorkflowApproval = database.prepare(`
    UPDATE workflows
    SET approval_status = ?, human_intervention_required = ?, updated_at = ?
    WHERE id = ?
  `);
  const insertProjectRepository = database.prepare(`
    INSERT INTO project_repositories (
      project_id, owner, name, full_name, html_url, default_branch, is_private, created_at, updated_at
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const selectProjectRepository = database.prepare(`
    SELECT project_id, owner, name, full_name, html_url, default_branch, is_private, created_at, updated_at
    FROM project_repositories
    WHERE project_id = ?
  `);

  const upsertTaskBranch = database.prepare(`
    INSERT INTO task_branches (task_id, project_id, branch, commit_sha, remote_url, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(task_id) DO UPDATE SET
      branch = excluded.branch,
      commit_sha = excluded.commit_sha,
      remote_url = excluded.remote_url,
      updated_at = excluded.updated_at
  `);
  const selectTaskBranch = database.prepare(`
    SELECT project_id, task_id, branch, commit_sha, remote_url, created_at, updated_at
    FROM task_branches
    WHERE task_id = ?
  `);

  const upsertTaskPullRequest = database.prepare(`
    INSERT INTO task_pull_requests (
      task_id, project_id, number, title, html_url, state, head_branch, base_branch, commit_sha, created_at, updated_at
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(task_id) DO UPDATE SET
      number = excluded.number,
      title = excluded.title,
      html_url = excluded.html_url,
      state = excluded.state,
      head_branch = excluded.head_branch,
      base_branch = excluded.base_branch,
      commit_sha = excluded.commit_sha,
      updated_at = excluded.updated_at
  `);
  const selectTaskPullRequest = database.prepare(`
    SELECT project_id, task_id, number, title, html_url, state, head_branch, base_branch, commit_sha, created_at, updated_at
    FROM task_pull_requests
    WHERE task_id = ?
  `);

  const upsertTaskRegistryPush = database.prepare(`
    INSERT INTO task_registry_pushes (
      task_id, project_id, registry, source_image, registry_image, image_id, digest, created_at, updated_at
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(task_id) DO UPDATE SET
      registry = excluded.registry,
      source_image = excluded.source_image,
      registry_image = excluded.registry_image,
      image_id = excluded.image_id,
      digest = excluded.digest,
      updated_at = excluded.updated_at
  `);
  const selectTaskRegistryPush = database.prepare(`
    SELECT project_id, task_id, registry, source_image, registry_image, image_id, digest, created_at, updated_at
    FROM task_registry_pushes
    WHERE task_id = ?
  `);

  const upsertTaskStagingDeployment = database.prepare(`
    INSERT INTO task_staging_deployments (
      task_id, project_id, workflow_id, container_name, container_id, image, host_port, running, created_at, updated_at
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(task_id) DO UPDATE SET
      workflow_id = excluded.workflow_id,
      container_name = excluded.container_name,
      container_id = excluded.container_id,
      image = excluded.image,
      host_port = excluded.host_port,
      running = excluded.running,
      updated_at = excluded.updated_at
  `);
  const selectTaskStagingDeployment = database.prepare(`
    SELECT project_id, task_id, workflow_id, container_name, container_id, image, host_port, running, created_at, updated_at
    FROM task_staging_deployments
    WHERE task_id = ?
  `);

  const upsertTaskDeploymentVerification = database.prepare(`
    INSERT INTO task_deployment_verifications (
      task_id, project_id, container_name, host_port, running, status_code, body, greeting_found, healthy, created_at, updated_at
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(task_id) DO UPDATE SET
      container_name = excluded.container_name,
      host_port = excluded.host_port,
      running = excluded.running,
      status_code = excluded.status_code,
      body = excluded.body,
      greeting_found = excluded.greeting_found,
      healthy = excluded.healthy,
      updated_at = excluded.updated_at
  `);
  const selectTaskDeploymentVerification = database.prepare(`
    SELECT project_id, task_id, container_name, host_port, running, status_code, body, greeting_found, healthy, created_at, updated_at
    FROM task_deployment_verifications
    WHERE task_id = ?
  `);

  const insertDeploymentHistory = database.prepare(`
    INSERT INTO deployment_history (
      id, project_id, task_id, event, status, detail,
      actor_subject, actor_email, actor_role, request_id, source_ip, created_at
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const selectTaskDeploymentHistory = database.prepare(`
    SELECT id, project_id, task_id, event, status, detail,
      actor_subject, actor_email, actor_role, request_id, source_ip, created_at
    FROM deployment_history
    WHERE task_id = ?
    ORDER BY created_at ASC, rowid ASC
  `);
  const selectProjectDeploymentHistory = database.prepare(`
    SELECT id, project_id, task_id, event, status, detail,
      actor_subject, actor_email, actor_role, request_id, source_ip, created_at
    FROM deployment_history
    WHERE project_id = ?
    ORDER BY created_at ASC, rowid ASC
  `);
  const insertLlmUsage = database.prepare(`
    INSERT INTO llm_usage_events (
      id, project_id, task_id, agent_id, provider, model, input_tokens, output_tokens, total_tokens, estimated, estimated_cost_usd, created_at
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const selectLlmUsage = database.prepare(`
    SELECT id, project_id, task_id, agent_id, provider, model, input_tokens, output_tokens, total_tokens, estimated, estimated_cost_usd, created_at
    FROM llm_usage_events
    ORDER BY created_at DESC, rowid DESC
  `);
  const mapLlmUsage = (row: LlmUsageRow): LlmUsageEvent => ({
    id: row.id,
    projectId: row.project_id,
    taskId: row.task_id,
    agentId: row.agent_id,
    provider: row.provider,
    model: row.model,
    inputTokens: row.input_tokens,
    outputTokens: row.output_tokens,
    totalTokens: row.total_tokens,
    estimated: row.estimated === 1,
    estimatedCostUsd: row.estimated_cost_usd,
    createdAt: row.created_at,
  });
  const matchesUsageFilter = (event: LlmUsageEvent, filter: LlmUsageFilter): boolean => {
    if (filter.projectId !== undefined && event.projectId !== filter.projectId) {
      return false;
    }
    if (filter.taskId !== undefined && event.taskId !== filter.taskId) {
      return false;
    }
    if (filter.agentId !== undefined && event.agentId !== filter.agentId) {
      return false;
    }
    return true;
  };
  const insertAgentResource = database.prepare(`
    INSERT INTO agent_resource_allocations (id, agent_id, project_id, task_id, started_at, released_at)
    VALUES (?, ?, ?, ?, ?, NULL)
  `);
  const releaseAgentResourceStatement = database.prepare(`
    UPDATE agent_resource_allocations
    SET released_at = ?
    WHERE id = ? AND released_at IS NULL
  `);
  const selectActiveAgentResources = database.prepare(`
    SELECT id, agent_id, project_id, task_id, started_at
    FROM agent_resource_allocations
    WHERE released_at IS NULL
    ORDER BY started_at ASC, rowid ASC
  `);
  const countCompletedAgentResourcesStatement = database.prepare(`
    SELECT COUNT(*) AS count
    FROM agent_resource_allocations
    WHERE agent_id = ? AND released_at IS NOT NULL
  `);
  const mapAgentResource = (row: AgentResourceRow): AgentResourceAllocation => ({
    id: row.id,
    agentId: row.agent_id,
    projectId: row.project_id,
    taskId: row.task_id,
    startedAt: row.started_at,
  });
  const insertWorkflowQueue = database.prepare(`
    INSERT INTO workflow_queue (
      id, workflow_id, project_id, task_id, status, result_status, error, created_at, updated_at, started_at, finished_at
    )
    VALUES (?, ?, ?, ?, 'queued', NULL, NULL, ?, ?, NULL, NULL)
  `);
  const selectWorkflowQueue = database.prepare(`
    SELECT id, workflow_id, project_id, task_id, status, result_status, error, created_at, updated_at, started_at, finished_at
    FROM workflow_queue
    ORDER BY created_at ASC, rowid ASC
  `);
  const selectWorkflowQueueItem = database.prepare(`
    SELECT id, workflow_id, project_id, task_id, status, result_status, error, created_at, updated_at, started_at, finished_at
    FROM workflow_queue
    WHERE id = ?
  `);
  const selectActiveWorkflowQueue = database.prepare(`
    SELECT id
    FROM workflow_queue
    WHERE workflow_id = ? AND status IN ('queued', 'running')
    LIMIT 1
  `);
  const selectNextQueuedWorkflow = database.prepare(`
    SELECT id, workflow_id, project_id, task_id, status, result_status, error, created_at, updated_at, started_at, finished_at
    FROM workflow_queue
    WHERE status = 'queued'
    ORDER BY created_at ASC, rowid ASC
    LIMIT 1
  `);
  const selectRunningWorkflowQueue = database.prepare(`
    SELECT id
    FROM workflow_queue
    WHERE status = 'running'
    LIMIT 1
  `);
  const updateWorkflowQueueRunning = database.prepare(`
    UPDATE workflow_queue
    SET status = 'running', started_at = ?, updated_at = ?, finished_at = NULL, error = NULL, result_status = NULL
    WHERE id = ?
  `);
  const updateWorkflowQueueQueued = database.prepare(`
    UPDATE workflow_queue
    SET status = 'queued', started_at = NULL, updated_at = ?
    WHERE id = ?
  `);
  const updateWorkflowQueueFinished = database.prepare(`
    UPDATE workflow_queue
    SET status = ?, result_status = ?, error = ?, finished_at = ?, updated_at = ?
    WHERE id = ?
  `);
  const mapWorkflowQueue = (row: WorkflowQueueRow): WorkflowQueueRecord => ({
    id: row.id,
    workflowId: row.workflow_id,
    projectId: row.project_id,
    taskId: row.task_id,
    status:
      row.status === "running" || row.status === "completed" || row.status === "failed" ? row.status : "queued",
    resultStatus: row.result_status,
    error: row.error,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    startedAt: row.started_at,
    finishedAt: row.finished_at,
  });
  const readWorkflowQueueItem = (id: string): WorkflowQueueRecord | undefined => {
    const row = selectWorkflowQueueItem.get(id) as unknown as WorkflowQueueRow | undefined;
    return row ? mapWorkflowQueue(row) : undefined;
  };

  const mapDeploymentHistory = (row: DeploymentHistoryRow): DeploymentHistoryRecord => ({
    id: row.id,
    projectId: row.project_id,
    taskId: row.task_id,
    event:
      row.event === "registry_pushed" || row.event === "staging_deployed" || row.event === "deployment_verified"
        ? row.event
        : "deployment_verified",
    status: row.status === "failed" ? "failed" : "succeeded",
    detail: row.detail,
    actorSubject: row.actor_subject ?? "",
    actorEmail: row.actor_email ?? "",
    actorRole: row.actor_role ?? "",
    requestId: row.request_id ?? "",
    sourceIp: row.source_ip ?? "",
    createdAt: row.created_at,
  });

  const recordDeploymentHistory = (
    projectId: string,
    taskId: string,
    event: DeploymentHistoryRecord["event"],
    status: DeploymentHistoryRecord["status"],
    detail: string,
    audit: Partial<RequestAudit> = {},
  ): void => {
    insertDeploymentHistory.run(
      crypto.randomUUID(),
      projectId,
      taskId,
      event,
      status,
      detail,
      audit.actorSubject ?? "",
      audit.actorEmail ?? "",
      audit.actorRole ?? "",
      audit.requestId ?? "",
      audit.sourceIp ?? "",
      new Date().toISOString(),
    );
  };

  const mapTaskDeploymentVerification = (row: TaskDeploymentVerificationRow): TaskDeploymentVerificationRecord => ({
    projectId: row.project_id,
    taskId: row.task_id,
    containerName: row.container_name,
    hostPort: row.host_port,
    running: row.running === 1,
    statusCode: row.status_code,
    body: row.body,
    greetingFound: row.greeting_found === 1,
    healthy: row.healthy === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  });

  const mapTaskStagingDeployment = (row: TaskStagingDeploymentRow): TaskStagingDeploymentRecord => ({
    projectId: row.project_id,
    taskId: row.task_id,
    workflowId: row.workflow_id,
    containerName: row.container_name,
    containerId: row.container_id,
    image: row.image,
    hostPort: row.host_port,
    running: row.running === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  });

  const mapTaskRegistryPush = (row: TaskRegistryPushRow): TaskRegistryPushRecord => ({
    projectId: row.project_id,
    taskId: row.task_id,
    registry: row.registry,
    sourceImage: row.source_image,
    registryImage: row.registry_image,
    imageId: row.image_id,
    digest: row.digest,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  });

  const mapTaskPullRequest = (row: TaskPullRequestRow): TaskPullRequestRecord => ({
    projectId: row.project_id,
    taskId: row.task_id,
    number: row.number,
    title: row.title,
    htmlUrl: row.html_url,
    state: row.state,
    head: row.head_branch,
    base: row.base_branch,
    commit: row.commit_sha,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  });

  const mapTaskBranch = (row: TaskBranchRow): TaskBranchRecord => ({
    projectId: row.project_id,
    taskId: row.task_id,
    branch: row.branch,
    commit: row.commit_sha,
    remoteUrl: row.remote_url,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  });

  const mapProjectRepository = (row: ProjectRepositoryRow): ProjectRepositoryRecord => ({
    projectId: row.project_id,
    owner: row.owner,
    name: row.name,
    fullName: row.full_name,
    htmlUrl: row.html_url,
    defaultBranch: row.default_branch,
    private: row.is_private === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  });

  const recordHistory = (
    workflowId: string,
    event: WorkflowHistoryRecord["event"],
    fromState: string,
    toState: string,
    detail: string,
    audit: Partial<WorkflowHistoryAudit> = {},
  ): void => {
    insertWorkflowHistory.run(
      crypto.randomUUID(),
      workflowId,
      event,
      fromState,
      toState,
      detail,
      audit.actorSubject ?? "",
      audit.actorEmail ?? "",
      audit.actorRole ?? "",
      audit.requestId ?? "",
      audit.sourceIp ?? "",
      audit.reason ?? "",
      new Date().toISOString(),
    );
  };

  return {
    createProject(input: CreateProjectInput): ProjectRecord {
      const now = new Date().toISOString();
      const project: ProjectRecord = {
        id: crypto.randomUUID(),
        name: input.name,
        description: input.description,
        status: "draft",
        createdAt: now,
        updatedAt: now,
      };

      insertProject.run(
        project.id,
        project.name,
        project.description,
        project.status,
        project.createdAt,
        project.updatedAt,
      );

      return project;
    },
    listProjects(): ProjectRecord[] {
      return (selectProjects.all() as unknown as ProjectRow[]).map(mapProject);
    },
    getProject(id: string): ProjectRecord | undefined {
      const row = selectProject.get(id) as unknown as ProjectRow | undefined;
      return row ? mapProject(row) : undefined;
    },
    createTask(projectId: string, input: CreateTaskInput): TaskRecord | undefined {
      const project = selectProject.get(projectId) as unknown as ProjectRow | undefined;
      if (!project) {
        return undefined;
      }

      const now = new Date().toISOString();
      const task: TaskRecord = {
        id: crypto.randomUUID(),
        projectId,
        title: input.title,
        description: input.description,
        status: "pending",
        createdAt: now,
        updatedAt: now,
      };

      insertTask.run(
        task.id,
        task.projectId,
        task.title,
        task.description,
        task.status,
        task.createdAt,
        task.updatedAt,
      );

      return task;
    },
    listTasks(projectId: string): TaskRecord[] {
      return (selectTasks.all(projectId) as unknown as TaskRow[]).map(mapTask);
    },
    getTask(id: string): TaskRecord | undefined {
      const row = selectTask.get(id) as unknown as TaskRow | undefined;
      return row ? mapTask(row) : undefined;
    },
    updateTaskStatus(id: string, status: TaskStatus): TaskRecord | undefined {
      const existing = selectTask.get(id) as unknown as TaskRow | undefined;
      if (!existing) {
        return undefined;
      }

      const updatedAt = new Date().toISOString();
      updateTask.run(status, updatedAt, id);
      const updated = selectTask.get(id) as unknown as TaskRow | undefined;
      return updated ? mapTask(updated) : undefined;
    },
    saveAgentRun(projectId: string, taskId: string, result: AgentRunResult): AgentRunRecord {
      const record: AgentRunRecord = {
        id: crypto.randomUUID(),
        projectId,
        taskId,
        agentId: result.agentId,
        status: result.status,
        result,
        createdAt: new Date().toISOString(),
      };

      insertAgentRun.run(
        record.id,
        record.projectId,
        record.taskId,
        record.agentId,
        record.status,
        JSON.stringify(record.result),
        record.createdAt,
      );

      return record;
    },
    listAgentRuns(taskId: string): AgentRunRecord[] {
      return (selectAgentRuns.all(taskId) as unknown as AgentRunRow[]).map(mapAgentRun);
    },
    listAllAgentRuns(): AgentRunRecord[] {
      return (selectAllAgentRuns.all() as unknown as AgentRunRow[]).map(mapAgentRun);
    },
    getAgentRun(id: string): AgentRunRecord | undefined {
      const row = selectAgentRun.get(id) as unknown as AgentRunRow | undefined;
      return row ? mapAgentRun(row) : undefined;
    },
    createWorkflow(
      projectId: string,
      taskId: string,
      submittedBy: string = "",
      audit: Partial<RequestAudit> = {},
    ): { workflow: WorkflowRecord; created: boolean } | undefined {
      const project = selectProject.get(projectId) as unknown as ProjectRow | undefined;
      const task = selectTask.get(taskId) as unknown as TaskRow | undefined;
      if (!project || !task || task.project_id !== projectId) {
        return undefined;
      }

      const existing = selectWorkflowForTask.get(taskId) as unknown as WorkflowRow | undefined;
      if (existing) {
        return { workflow: mapWorkflow(existing), created: false };
      }

      const now = new Date().toISOString();
      const workflow: WorkflowRecord = {
        id: crypto.randomUUID(),
        projectId,
        taskId,
        state: "TASK_CREATED",
        retryCount: 0,
        humanInterventionRequired: false,
        stageStartedAt: now,
        timedOut: false,
        approvalStatus: "none",
        submittedBy,
        createdAt: now,
        updatedAt: now,
      };
      insertWorkflow.run(
        workflow.id,
        workflow.projectId,
        workflow.taskId,
        workflow.state,
        workflow.retryCount,
        0,
        workflow.stageStartedAt,
        0,
        workflow.approvalStatus,
        workflow.submittedBy,
        workflow.createdAt,
        workflow.updatedAt,
      );
      recordHistory(workflow.id, "created", "", workflow.state, "Workflow created.", audit);
      return { workflow, created: true };
    },
    getWorkflowForTask(taskId: string): WorkflowRecord | undefined {
      const row = selectWorkflowForTask.get(taskId) as unknown as WorkflowRow | undefined;
      return row ? mapWorkflow(row) : undefined;
    },
    getWorkflow(id: string): WorkflowRecord | undefined {
      const row = selectWorkflow.get(id) as unknown as WorkflowRow | undefined;
      return row ? mapWorkflow(row) : undefined;
    },
    updateWorkflowState(id: string, state: WorkflowState, audit: Partial<RequestAudit> = {}): WorkflowRecord | undefined {
      const existing = selectWorkflow.get(id) as unknown as WorkflowRow | undefined;
      if (!existing) {
        return undefined;
      }

      const now = new Date().toISOString();
      const approvalStatus = state === "HUMAN_APPROVAL" ? "pending" : (existing.approval_status ?? "none");
      updateWorkflow.run(state, now, approvalStatus, now, id);
      recordHistory(id, "advanced", existing.state, state, "Workflow advanced to the next state.", audit);
      if (state === "HUMAN_APPROVAL") {
        recordHistory(
          id,
          "approval_requested",
          existing.state,
          state,
          "Human approval is required before deployment.",
          audit,
        );
      }
      const updated = selectWorkflow.get(id) as unknown as WorkflowRow | undefined;
      return updated ? mapWorkflow(updated) : undefined;
    },
    recordWorkflowRetry(
      id: string,
      audit: Partial<RequestAudit> = {},
    ): { workflow: WorkflowRecord; allowed: boolean } | undefined {
      const existing = selectWorkflow.get(id) as unknown as WorkflowRow | undefined;
      if (!existing) {
        return undefined;
      }

      const decision = decideWorkflowRetry(existing.retry_count ?? 0);
      const now = new Date().toISOString();
      updateWorkflowRetry.run(
        decision.retryCount,
        decision.humanInterventionRequired ? 1 : 0,
        decision.allowed ? now : (existing.stage_started_at ?? now),
        now,
        id,
      );
      recordHistory(
        id,
        decision.allowed ? "retried" : "retry_limit_reached",
        existing.state,
        existing.state,
        decision.allowed
          ? `Workflow retry ${decision.retryCount} recorded.`
          : "Workflow retry limit reached. Human intervention is required.",
        audit,
      );
      const updated = selectWorkflow.get(id) as unknown as WorkflowRow | undefined;
      return updated ? { workflow: mapWorkflow(updated), allowed: decision.allowed } : undefined;
    },
    markWorkflowTimedOut(id: string, audit: Partial<RequestAudit> = {}): WorkflowRecord | undefined {
      const existing = selectWorkflow.get(id) as unknown as WorkflowRow | undefined;
      if (!existing) {
        return undefined;
      }

      updateWorkflowTimeout.run(new Date().toISOString(), id);
      if (existing.timed_out !== 1) {
        recordHistory(id, "timed_out", existing.state, existing.state, "Workflow stage timed out.", audit);
      }
      const updated = selectWorkflow.get(id) as unknown as WorkflowRow | undefined;
      return updated ? mapWorkflow(updated) : undefined;
    },
    listWorkflowsNeedingRecovery(): WorkflowRecord[] {
      return (selectWorkflowsNeedingRecovery.all() as unknown as WorkflowRow[]).map(mapWorkflow);
    },
    recoverWorkflow(
      id: string,
      audit: Partial<RequestAudit> = {},
    ): {
      workflow: WorkflowRecord;
      recovered: boolean;
      action: "restore" | "resume" | "none";
      reason: "completed" | "timed_out" | "human_intervention" | "stored_state";
    } | undefined {
      const existing = selectWorkflow.get(id) as unknown as WorkflowRow | undefined;
      if (!existing) {
        return undefined;
      }

      const current = mapWorkflow(existing);
      const plan = workflowRecoveryPlan(current);
      if (!plan.recoverable) {
        return {
          workflow: current,
          recovered: false,
          action: plan.action,
          reason: plan.reason,
        };
      }

      if (plan.action === "restore") {
        const now = new Date().toISOString();
        updateWorkflowRecovery.run(now, now, id);
        recordHistory(
          id,
          "recovered",
          current.state,
          current.state,
          plan.reason === "timed_out"
            ? "Workflow recovered after timeout."
            : "Workflow recovered after human intervention.",
          audit,
        );
      } else {
        recordHistory(id, "recovered", current.state, current.state, "Workflow recovered from stored state.", audit);
      }

      const updated = selectWorkflow.get(id) as unknown as WorkflowRow | undefined;
      return {
        workflow: updated ? mapWorkflow(updated) : current,
        recovered: true,
        action: plan.action,
        reason: plan.reason,
      };
    },
    recordWorkflowApproval(
      id: string,
      decision: "approved" | "rejected",
      audit: Partial<WorkflowHistoryAudit> = {},
    ): {
      workflow: WorkflowRecord;
      allowed: boolean;
    } | undefined {
      const existing = selectWorkflow.get(id) as unknown as WorkflowRow | undefined;
      if (!existing) {
        return undefined;
      }

      const current = mapWorkflow(existing);
      if (!canRecordApproval(current.state)) {
        return { workflow: current, allowed: false };
      }

      updateWorkflowApproval.run(decision, decision === "rejected" ? 1 : 0, new Date().toISOString(), id);
      recordHistory(
        id,
        decision,
        current.state,
        current.state,
        decision === "approved" ? "Workflow approved for deployment." : "Workflow rejected. Deployment remains blocked.",
        audit,
      );
      const updated = selectWorkflow.get(id) as unknown as WorkflowRow | undefined;
      return updated ? { workflow: mapWorkflow(updated), allowed: true } : undefined;
    },
    linkProjectRepository(
      projectId: string,
      repository: Omit<ProjectRepositoryRecord, "projectId" | "createdAt" | "updatedAt">,
    ): ProjectRepositoryRecord | undefined {
      const project = selectProject.get(projectId) as unknown as ProjectRow | undefined;
      if (!project) {
        return undefined;
      }
      const now = new Date().toISOString();
      insertProjectRepository.run(
        projectId,
        repository.owner,
        repository.name,
        repository.fullName,
        repository.htmlUrl,
        repository.defaultBranch,
        repository.private ? 1 : 0,
        now,
        now,
      );
      const stored = selectProjectRepository.get(projectId) as unknown as ProjectRepositoryRow | undefined;
      return stored ? mapProjectRepository(stored) : undefined;
    },
    getProjectRepository(projectId: string): ProjectRepositoryRecord | undefined {
      const row = selectProjectRepository.get(projectId) as unknown as ProjectRepositoryRow | undefined;
      return row ? mapProjectRepository(row) : undefined;
    },
    saveTaskBranch(
      projectId: string,
      taskId: string,
      branch: Omit<TaskBranchRecord, "projectId" | "taskId" | "createdAt" | "updatedAt">,
    ): TaskBranchRecord | undefined {
      const task = selectTask.get(taskId) as unknown as TaskRow | undefined;
      if (!task || task.project_id !== projectId) {
        return undefined;
      }
      const existing = selectTaskBranch.get(taskId) as unknown as TaskBranchRow | undefined;
      const now = new Date().toISOString();
      upsertTaskBranch.run(
        taskId,
        projectId,
        branch.branch,
        branch.commit,
        branch.remoteUrl,
        existing?.created_at ?? now,
        now,
      );
      const stored = selectTaskBranch.get(taskId) as unknown as TaskBranchRow | undefined;
      return stored ? mapTaskBranch(stored) : undefined;
    },
    getTaskBranch(taskId: string): TaskBranchRecord | undefined {
      const row = selectTaskBranch.get(taskId) as unknown as TaskBranchRow | undefined;
      return row ? mapTaskBranch(row) : undefined;
    },
    saveTaskPullRequest(
      projectId: string,
      taskId: string,
      pullRequest: Omit<TaskPullRequestRecord, "projectId" | "taskId" | "createdAt" | "updatedAt">,
    ): TaskPullRequestRecord | undefined {
      const task = selectTask.get(taskId) as unknown as TaskRow | undefined;
      if (!task || task.project_id !== projectId) {
        return undefined;
      }
      const existing = selectTaskPullRequest.get(taskId) as unknown as TaskPullRequestRow | undefined;
      const now = new Date().toISOString();
      upsertTaskPullRequest.run(
        taskId,
        projectId,
        pullRequest.number,
        pullRequest.title,
        pullRequest.htmlUrl,
        pullRequest.state,
        pullRequest.head,
        pullRequest.base,
        pullRequest.commit,
        existing?.created_at ?? now,
        now,
      );
      const stored = selectTaskPullRequest.get(taskId) as unknown as TaskPullRequestRow | undefined;
      return stored ? mapTaskPullRequest(stored) : undefined;
    },
    getTaskPullRequest(taskId: string): TaskPullRequestRecord | undefined {
      const row = selectTaskPullRequest.get(taskId) as unknown as TaskPullRequestRow | undefined;
      return row ? mapTaskPullRequest(row) : undefined;
    },
    saveTaskRegistryPush(
      projectId: string,
      taskId: string,
      push: Omit<TaskRegistryPushRecord, "projectId" | "taskId" | "createdAt" | "updatedAt">,
      audit: Partial<RequestAudit> = {},
    ): TaskRegistryPushRecord | undefined {
      const task = selectTask.get(taskId) as unknown as TaskRow | undefined;
      if (!task || task.project_id !== projectId) {
        return undefined;
      }
      const existing = selectTaskRegistryPush.get(taskId) as unknown as TaskRegistryPushRow | undefined;
      const now = new Date().toISOString();
      upsertTaskRegistryPush.run(
        taskId,
        projectId,
        push.registry,
        push.sourceImage,
        push.registryImage,
        push.imageId,
        push.digest,
        existing?.created_at ?? now,
        now,
      );
      const stored = selectTaskRegistryPush.get(taskId) as unknown as TaskRegistryPushRow | undefined;
      if (stored) {
        recordDeploymentHistory(
          projectId,
          taskId,
          "registry_pushed",
          "succeeded",
          `Pushed ${stored.registry_image} with digest ${stored.digest}.`,
          audit,
        );
      }
      return stored ? mapTaskRegistryPush(stored) : undefined;
    },
    getTaskRegistryPush(taskId: string): TaskRegistryPushRecord | undefined {
      const row = selectTaskRegistryPush.get(taskId) as unknown as TaskRegistryPushRow | undefined;
      return row ? mapTaskRegistryPush(row) : undefined;
    },
    saveTaskStagingDeployment(
      projectId: string,
      taskId: string,
      deployment: Omit<TaskStagingDeploymentRecord, "projectId" | "taskId" | "createdAt" | "updatedAt">,
      audit: Partial<RequestAudit> = {},
    ): TaskStagingDeploymentRecord | undefined {
      const task = selectTask.get(taskId) as unknown as TaskRow | undefined;
      if (!task || task.project_id !== projectId) {
        return undefined;
      }
      const existing = selectTaskStagingDeployment.get(taskId) as unknown as TaskStagingDeploymentRow | undefined;
      const now = new Date().toISOString();
      upsertTaskStagingDeployment.run(
        taskId,
        projectId,
        deployment.workflowId,
        deployment.containerName,
        deployment.containerId,
        deployment.image,
        deployment.hostPort,
        deployment.running ? 1 : 0,
        existing?.created_at ?? now,
        now,
      );
      const stored = selectTaskStagingDeployment.get(taskId) as unknown as TaskStagingDeploymentRow | undefined;
      if (stored) {
        recordDeploymentHistory(
          projectId,
          taskId,
          "staging_deployed",
          stored.running === 1 ? "succeeded" : "failed",
          `Deployed ${stored.image} as ${stored.container_name} on port ${stored.host_port}.`,
          audit,
        );
      }
      return stored ? mapTaskStagingDeployment(stored) : undefined;
    },
    getTaskStagingDeployment(taskId: string): TaskStagingDeploymentRecord | undefined {
      const row = selectTaskStagingDeployment.get(taskId) as unknown as TaskStagingDeploymentRow | undefined;
      return row ? mapTaskStagingDeployment(row) : undefined;
    },
    saveTaskDeploymentVerification(
      projectId: string,
      taskId: string,
      verification: Omit<TaskDeploymentVerificationRecord, "projectId" | "taskId" | "createdAt" | "updatedAt">,
      audit: Partial<RequestAudit> = {},
    ): TaskDeploymentVerificationRecord | undefined {
      const task = selectTask.get(taskId) as unknown as TaskRow | undefined;
      if (!task || task.project_id !== projectId) {
        return undefined;
      }
      const existing = selectTaskDeploymentVerification.get(taskId) as unknown as TaskDeploymentVerificationRow | undefined;
      const now = new Date().toISOString();
      upsertTaskDeploymentVerification.run(
        taskId,
        projectId,
        verification.containerName,
        verification.hostPort,
        verification.running ? 1 : 0,
        verification.statusCode,
        verification.body,
        verification.greetingFound ? 1 : 0,
        verification.healthy ? 1 : 0,
        existing?.created_at ?? now,
        now,
      );
      const stored = selectTaskDeploymentVerification.get(taskId) as unknown as TaskDeploymentVerificationRow | undefined;
      if (stored) {
        recordDeploymentHistory(
          projectId,
          taskId,
          "deployment_verified",
          stored.healthy === 1 ? "succeeded" : "failed",
          stored.healthy === 1
            ? `Verified ${stored.container_name} on port ${stored.host_port} as healthy.`
            : `Verified ${stored.container_name} on port ${stored.host_port} as unhealthy.`,
          audit,
        );
      }
      return stored ? mapTaskDeploymentVerification(stored) : undefined;
    },
    getTaskDeploymentVerification(taskId: string): TaskDeploymentVerificationRecord | undefined {
      const row = selectTaskDeploymentVerification.get(taskId) as unknown as TaskDeploymentVerificationRow | undefined;
      return row ? mapTaskDeploymentVerification(row) : undefined;
    },
    listTaskDeploymentHistory(taskId: string): DeploymentHistoryRecord[] {
      return (selectTaskDeploymentHistory.all(taskId) as unknown as DeploymentHistoryRow[]).map(mapDeploymentHistory);
    },
    listProjectDeploymentHistory(projectId: string): DeploymentHistoryRecord[] {
      return (selectProjectDeploymentHistory.all(projectId) as unknown as DeploymentHistoryRow[]).map(mapDeploymentHistory);
    },
    allocateAgentResource(agentId: string, projectId: string, taskId: string): AgentResourceAllocation {
      const allocation: AgentResourceAllocation = {
        id: crypto.randomUUID(),
        agentId,
        projectId,
        taskId,
        startedAt: new Date().toISOString(),
      };
      insertAgentResource.run(allocation.id, agentId, projectId, taskId, allocation.startedAt);
      return allocation;
    },
    releaseAgentResource(id: string): void {
      releaseAgentResourceStatement.run(new Date().toISOString(), id);
    },
    listActiveAgentResources(): AgentResourceAllocation[] {
      return (selectActiveAgentResources.all() as unknown as AgentResourceRow[]).map(mapAgentResource);
    },
    countCompletedAgentResources(agentId: string): number {
      const row = countCompletedAgentResourcesStatement.get(agentId) as unknown as { count: number } | undefined;
      return row?.count ?? 0;
    },
    recordLlmUsage(input: LlmUsageInput): LlmUsageEvent {
      const record: LlmUsageEvent = {
        id: crypto.randomUUID(),
        ...input,
        createdAt: new Date().toISOString(),
      };
      insertLlmUsage.run(
        record.id,
        record.projectId,
        record.taskId,
        record.agentId,
        record.provider,
        record.model,
        record.inputTokens,
        record.outputTokens,
        record.totalTokens,
        record.estimated ? 1 : 0,
        record.estimatedCostUsd,
        record.createdAt,
      );
      return record;
    },
    listLlmUsage(filter: LlmUsageFilter = {}): LlmUsageEvent[] {
      return (selectLlmUsage.all() as unknown as LlmUsageRow[]).map(mapLlmUsage).filter((event) => matchesUsageFilter(event, filter));
    },
    summarizeLlmUsage(filter: LlmUsageFilter = {}): LlmUsageSummary {
      const events = (selectLlmUsage.all() as unknown as LlmUsageRow[]).map(mapLlmUsage).filter((event) => matchesUsageFilter(event, filter));
      const summary = events.reduce<LlmUsageSummary>(
        (total, event) => ({
          requestCount: total.requestCount + 1,
          inputTokens: total.inputTokens + event.inputTokens,
          outputTokens: total.outputTokens + event.outputTokens,
          totalTokens: total.totalTokens + event.totalTokens,
          estimatedCostUsd: total.estimatedCostUsd + event.estimatedCostUsd,
        }),
        { requestCount: 0, inputTokens: 0, outputTokens: 0, totalTokens: 0, estimatedCostUsd: 0 },
      );
      return {
        ...summary,
        estimatedCostUsd: Math.round(summary.estimatedCostUsd * 1_000_000_000) / 1_000_000_000,
      };
    },
    enqueueWorkflow(workflowId: string): WorkflowQueueRecord | "missing" | "active" {
      const workflow = selectWorkflow.get(workflowId) as unknown as { id: string; project_id: string; task_id: string } | undefined;
      if (!workflow) {
        return "missing";
      }
      if (selectActiveWorkflowQueue.get(workflowId)) {
        return "active";
      }
      const id = crypto.randomUUID();
      const now = new Date().toISOString();
      insertWorkflowQueue.run(id, workflow.id, workflow.project_id, workflow.task_id, now, now);
      return readWorkflowQueueItem(id) ?? "missing";
    },
    listWorkflowQueue(): WorkflowQueueRecord[] {
      return (selectWorkflowQueue.all() as unknown as WorkflowQueueRow[]).map(mapWorkflowQueue);
    },
    getWorkflowQueueItem(id: string): WorkflowQueueRecord | undefined {
      return readWorkflowQueueItem(id);
    },
    getNextQueuedWorkflow(): WorkflowQueueRecord | undefined {
      const row = selectNextQueuedWorkflow.get() as unknown as WorkflowQueueRow | undefined;
      return row ? mapWorkflowQueue(row) : undefined;
    },
    hasRunningWorkflowQueueItem(): boolean {
      return selectRunningWorkflowQueue.get() !== undefined;
    },
    markWorkflowQueueRunning(id: string): WorkflowQueueRecord | undefined {
      const now = new Date().toISOString();
      updateWorkflowQueueRunning.run(now, now, id);
      return readWorkflowQueueItem(id);
    },
    markWorkflowQueueQueued(id: string): WorkflowQueueRecord | undefined {
      updateWorkflowQueueQueued.run(new Date().toISOString(), id);
      return readWorkflowQueueItem(id);
    },
    finishWorkflowQueueItem(
      id: string,
      status: "completed" | "failed",
      resultStatus: string | null,
      error: string | null,
    ): WorkflowQueueRecord | undefined {
      const now = new Date().toISOString();
      updateWorkflowQueueFinished.run(status, resultStatus, error, now, now, id);
      return readWorkflowQueueItem(id);
    },
    listWorkflowHistory(workflowId: string): WorkflowHistoryRecord[] {
      return (selectWorkflowHistory.all(workflowId) as unknown as WorkflowHistoryRow[]).map((row) => ({
        id: row.id,
        workflowId: row.workflow_id,
        event: row.event as WorkflowHistoryRecord["event"],
        fromState: row.from_state,
        toState: row.to_state,
        detail: row.detail,
        actorSubject: row.actor_subject ?? "",
        actorEmail: row.actor_email ?? "",
        actorRole: row.actor_role ?? "",
        requestId: row.request_id ?? "",
        sourceIp: row.source_ip ?? "",
        reason: row.reason ?? "",
        createdAt: row.created_at,
      }));
    },
    close(): void {
      database.close();
    },
  };
}
