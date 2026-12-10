import assert from "node:assert/strict";
import test from "node:test";
import { parseTask, parseTaskList } from "./tasks";

const sample = {
  id: "task-1",
  projectId: "project-1",
  title: "Write the greeting",
  description: "Show Hello Maigha AI Factory",
  status: "pending",
  createdAt: "2026-12-10T07:00:00.000Z",
  updatedAt: "2026-12-10T07:00:00.000Z",
};

test("parseTask accepts a task record", () => {
  const task = parseTask(sample);
  assert.equal(task.status, "pending");
});

test("parseTaskList accepts a task collection", () => {
  const tasks = parseTaskList({ tasks: [sample] });
  assert.equal(tasks.length, 1);
  assert.equal(tasks[0]?.title, "Write the greeting");
});

test("parseTaskList rejects an invalid collection", () => {
  assert.throws(() => parseTaskList({ tasks: [{ title: "Missing fields" }] }), /invalid/);
});
