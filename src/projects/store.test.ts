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
