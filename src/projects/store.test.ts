import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { openProjectStore } from "./store.js";
import { parseCreateTask, parseTaskStatus, TaskValidationError } from "./task-validation.js";
import { parseCreateProject, ProjectValidationError } from "./validation.js";

test("parseCreateProject trims a valid project", () => {
  const input = parseCreateProject({
    name: "  Hello Factory  ",
    description: "  First project  ",
  });

  assert.equal(input.name, "Hello Factory");
  assert.equal(input.description, "First project");
});

test("parseCreateProject rejects a blank name", () => {
  assert.throws(() => parseCreateProject({ name: "   " }), ProjectValidationError);
});

test("project store persists a project across reopen", () => {
  const directory = mkdtempSync(join(tmpdir(), "maigha-projects-"));
  const databasePath = join(directory, "factory.sqlite");

  try {
    const first = openProjectStore(databasePath);
    const created = first.createProject({
      name: "Hello Factory",
      description: "Persisted project",
    });
    first.close();

    const second = openProjectStore(databasePath);
    const loaded = second.getProject(created.id);
    const listed = second.listProjects();
    second.close();

    assert.equal(loaded?.name, "Hello Factory");
    assert.equal(loaded?.description, "Persisted project");
    assert.equal(loaded?.status, "draft");
    assert.equal(listed.length, 1);
    assert.equal(listed[0]?.id, created.id);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("parseCreateTask rejects a blank title", () => {
  assert.throws(() => parseCreateTask({ title: "  " }), TaskValidationError);
});

test("parseTaskStatus rejects an unknown status", () => {
  assert.throws(() => parseTaskStatus({ status: "queued" }), TaskValidationError);
});

test("agent run store persists architect output across reopen", () => {
  const directory = mkdtempSync(join(tmpdir(), "maigha-runs-"));
  const databasePath = join(directory, "factory.sqlite");

  try {
    const first = openProjectStore(databasePath);
    const project = first.createProject({ name: "Hello Factory", description: "" });
    const task = first.createTask(project.id, {
      title: "Write the greeting",
      description: "Show Hello Maigha AI Factory",
    });
    const saved = first.saveAgentRun(project.id, task?.id ?? "", {
      taskId: task?.id ?? "",
      agentId: "architect",
      status: "succeeded",
      inputReferences: [`project:${project.id}`, `task:${task?.id ?? ""}`],
      outputArtifacts: [{ name: "architecture.md", content: "# Architecture\n" }],
      architecture: {
        summary: "Architecture for the submitted task.",
        architecture: "A small web application.",
        acceptanceCriteria: ["The design covers the submitted requirement."],
      },
      errors: [],
      durationMs: 4,
      modelUsage: { provider: "mock", model: "mock-model" },
    });
    first.close();

    const second = openProjectStore(databasePath);
    const loaded = second.getAgentRun(saved.id);
    const listed = second.listAgentRuns(task?.id ?? "");
    second.close();

    assert.equal(loaded?.id, saved.id);
    assert.equal(loaded?.result.outputArtifacts[0]?.name, "architecture.md");
    assert.equal(loaded?.result.architecture?.summary, "Architecture for the submitted task.");
    assert.equal(listed.length, 1);
    assert.equal(listed[0]?.status, "succeeded");
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("task store persists tasks and status across reopen", () => {
  const directory = mkdtempSync(join(tmpdir(), "maigha-tasks-"));
  const databasePath = join(directory, "factory.sqlite");

  try {
    const first = openProjectStore(databasePath);
    const project = first.createProject({ name: "Hello Factory", description: "" });
    const created = first.createTask(project.id, {
      title: "Write the greeting",
      description: "Show Hello Maigha AI Factory",
    });
    assert.equal(created?.status, "pending");
    const updated = first.updateTaskStatus(created?.id ?? "", "in_progress");
    assert.equal(updated?.status, "in_progress");
    first.close();

    const second = openProjectStore(databasePath);
    const listed = second.listTasks(project.id);
    second.close();

    assert.equal(listed.length, 1);
    assert.equal(listed[0]?.title, "Write the greeting");
    assert.equal(listed[0]?.status, "in_progress");
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("workflow store persists TASK_CREATED across reopen", () => {
  const directory = mkdtempSync(join(tmpdir(), "maigha-workflows-"));
  const databasePath = join(directory, "factory.sqlite");

  try {
    const first = openProjectStore(databasePath);
    const project = first.createProject({ name: "Hello Factory", description: "" });
    const task = first.createTask(project.id, {
      title: "Write the greeting",
      description: "Show Hello Maigha AI Factory",
    });
    const created = first.createWorkflow(project.id, task?.id ?? "");
    const repeated = first.createWorkflow(project.id, task?.id ?? "");
    assert.equal(created?.created, true);
    assert.equal(created?.workflow.state, "TASK_CREATED");
    assert.equal(created?.workflow.retryCount, 0);
    assert.equal(created?.workflow.humanInterventionRequired, false);
    assert.equal(repeated?.created, false);
    assert.equal(repeated?.workflow.id, created?.workflow.id);
    first.close();

    const second = openProjectStore(databasePath);
    const loaded = second.getWorkflow(created?.workflow.id ?? "");
    const loadedForTask = second.getWorkflowForTask(task?.id ?? "");
    const history = second.listWorkflowHistory(created?.workflow.id ?? "");
    second.close();

    assert.equal(loaded?.state, "TASK_CREATED");
    assert.equal(loadedForTask?.id, created?.workflow.id);
    assert.equal(history[0]?.event, "created");
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("workflow store recovers a timed-out workflow and keeps the restored state", () => {
  const directory = mkdtempSync(join(tmpdir(), "maigha-workflow-recovery-"));
  const databasePath = join(directory, "factory.sqlite");

  try {
    const first = openProjectStore(databasePath);
    const project = first.createProject({ name: "Hello Factory", description: "" });
    const task = first.createTask(project.id, {
      title: "Write the greeting",
      description: "Show Hello Maigha AI Factory",
    });
    const created = first.createWorkflow(project.id, task?.id ?? "");
    const workflowId = created?.workflow.id ?? "";
    first.markWorkflowTimedOut(workflowId);
    assert.equal(first.listWorkflowsNeedingRecovery().some((workflow) => workflow.id === workflowId), true);
    const recovered = first.recoverWorkflow(workflowId);
    assert.equal(recovered?.recovered, true);
    assert.equal(recovered?.action, "restore");
    assert.equal(recovered?.reason, "timed_out");
    assert.equal(recovered?.workflow.state, "TASK_CREATED");
    assert.equal(recovered?.workflow.timedOut, false);
    assert.equal(recovered?.workflow.humanInterventionRequired, false);
    assert.equal(recovered?.workflow.retryCount, 0);
    assert.equal(first.listWorkflowsNeedingRecovery().length, 0);
    first.close();

    const second = openProjectStore(databasePath);
    const loaded = second.getWorkflow(workflowId);
    const history = second.listWorkflowHistory(workflowId);
    second.close();

    assert.equal(loaded?.state, "TASK_CREATED");
    assert.equal(loaded?.timedOut, false);
    assert.equal(history.at(-1)?.event, "recovered");
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("workflow store keeps an approval decision across reopen", () => {
  const directory = mkdtempSync(join(tmpdir(), "maigha-workflow-approval-"));
  const databasePath = join(directory, "factory.sqlite");

  try {
    const first = openProjectStore(databasePath);
    const project = first.createProject({ name: "Hello Factory", description: "" });
    const task = first.createTask(project.id, {
      title: "Write the greeting",
      description: "Show Hello Maigha AI Factory",
    });
    const created = first.createWorkflow(project.id, task?.id ?? "", "user-submitter");
    const workflowId = created?.workflow.id ?? "";
    assert.equal(created?.workflow.approvalStatus, "none");
    assert.equal(created?.workflow.submittedBy, "user-submitter");
    first.updateWorkflowState(workflowId, "HUMAN_APPROVAL");
    assert.equal(first.getWorkflow(workflowId)?.approvalStatus, "pending");
    const approved = first.recordWorkflowApproval(workflowId, "approved", {
      actorSubject: "user-approver",
      actorEmail: "operator@example.test",
      actorRole: "approver",
      requestId: "req-1",
      sourceIp: "127.0.0.1",
      reason: "Approved for staging.",
    });
    assert.equal(approved?.allowed, true);
    assert.equal(approved?.workflow.approvalStatus, "approved");
    first.close();

    const second = openProjectStore(databasePath);
    const loaded = second.getWorkflow(workflowId);
    const history = second.listWorkflowHistory(workflowId);
    second.close();

    assert.equal(loaded?.approvalStatus, "approved");
    assert.equal(loaded?.submittedBy, "user-submitter");
    assert.equal(loaded?.state, "HUMAN_APPROVAL");
    assert.equal(history.some((event) => event.event === "approval_requested"), true);
    const approvedEvent = history.at(-1);
    assert.equal(approvedEvent?.event, "approved");
    assert.equal(approvedEvent?.actorSubject, "user-approver");
    assert.equal(approvedEvent?.actorEmail, "operator@example.test");
    assert.equal(approvedEvent?.actorRole, "approver");
    assert.equal(approvedEvent?.requestId, "req-1");
    assert.equal(approvedEvent?.sourceIp, "127.0.0.1");
    assert.equal(approvedEvent?.reason, "Approved for staging.");
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("project repository link persists across reopen", () => {
  const directory = mkdtempSync(join(tmpdir(), "maigha-github-"));
  const databasePath = join(directory, "factory.sqlite");

  try {
    const first = openProjectStore(databasePath);
    const project = first.createProject({ name: "Hello Factory", description: "GitHub project" });
    const linked = first.linkProjectRepository(project.id, {
      owner: "MaighaInc",
      name: "MaighaAgentFactory",
      fullName: "MaighaInc/MaighaAgentFactory",
      htmlUrl: "https://github.com/MaighaInc/MaighaAgentFactory",
      defaultBranch: "main",
      private: false,
    });
    first.close();

    const second = openProjectStore(databasePath);
    const loaded = second.getProjectRepository(project.id);
    second.close();

    assert.equal(linked?.fullName, "MaighaInc/MaighaAgentFactory");
    assert.equal(loaded?.owner, "MaighaInc");
    assert.equal(loaded?.name, "MaighaAgentFactory");
    assert.equal(loaded?.htmlUrl, "https://github.com/MaighaInc/MaighaAgentFactory");
    assert.equal(loaded?.defaultBranch, "main");
    assert.equal(loaded?.private, false);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
