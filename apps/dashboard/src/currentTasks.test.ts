import assert from "node:assert/strict";
import test from "node:test";
import { collectCurrentTasks, isCurrentTask } from "./currentTasks";
import type { TaskRecord } from "./tasks";

function task(overrides: Partial<TaskRecord> & Pick<TaskRecord, "id" | "title" | "status" | "updatedAt">): TaskRecord {
  return {
    projectId: "project-1",
    description: "",
    createdAt: "2026-12-10T07:00:00.000Z",
    ...overrides,
  };
}

test("isCurrentTask keeps unfinished tasks and excludes done tasks", () => {
  assert.equal(isCurrentTask("pending"), true);
  assert.equal(isCurrentTask("in_progress"), true);
  assert.equal(isCurrentTask("blocked"), true);
  assert.equal(isCurrentTask("done"), false);
});

test("collectCurrentTasks lists unfinished tasks newest first", () => {
  const current = collectCurrentTasks([
    {
      projectId: "project-1",
      projectName: "Hello Factory",
      task: task({
        id: "task-done",
        title: "Finished greeting",
        status: "done",
        updatedAt: "2026-12-10T07:04:00.000Z",
      }),
      workflowState: "COMPLETED",
    },
    {
      projectId: "project-1",
      projectName: "Hello Factory",
      task: task({
        id: "task-pending",
        title: "Pending greeting",
        status: "pending",
        updatedAt: "2026-12-10T07:01:00.000Z",
      }),
      workflowState: null,
    },
    {
      projectId: "project-2",
      projectName: "Second Factory",
      task: task({
        id: "task-active",
        projectId: "project-2",
        title: "Active greeting",
        status: "in_progress",
        updatedAt: "2026-12-10T07:03:00.000Z",
      }),
      workflowState: "ARCHITECTURE",
    },
  ]);

  assert.deepEqual(
    current.map((item) => item.title),
    ["Active greeting", "Pending greeting"],
  );
  assert.equal(current[0]?.projectName, "Second Factory");
  assert.equal(current[0]?.workflowState, "ARCHITECTURE");
  assert.equal(current[1]?.workflowState, "No workflow");
});
