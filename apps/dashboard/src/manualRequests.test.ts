import assert from "node:assert/strict";
import test from "node:test";
import {
  assertManualPath,
  buildManualRequest,
  emptyManualContext,
  listManualActions,
  parseCustomBody,
  readableManualActions,
} from "./manualRequests";

test("listManualActions includes factory reads and task writes", () => {
  const actions = listManualActions();
  assert.equal(actions.some((action) => action.id === "health" && action.method === "GET"), true);
  assert.equal(actions.some((action) => action.id === "compose-start" && action.method === "POST"), true);
  assert.equal(actions.some((action) => action.id === "architect-run"), true);
  assert.equal(actions.some((action) => action.id === "workflow-approve"), true);
  assert.equal(actions.length > 70, true);
});

test("buildManualRequest targets the selected task and workflow", () => {
  const context = {
    ...emptyManualContext(),
    projectId: "project-1",
    taskId: "task-1",
    workflowId: "workflow-1",
    requirement: "Build a Hello World web application displaying Hello Maigha AI Factory",
  };
  assert.deepEqual(buildManualRequest("compose-start", context), {
    method: "POST",
    path: "/api/projects/project-1/tasks/task-1/docker/compose/start",
  });
  assert.deepEqual(buildManualRequest("submit-requirement", context), {
    method: "POST",
    path: "/api/projects/project-1/requirements",
    body: { requirement: "Build a Hello World web application displaying Hello Maigha AI Factory" },
  });
  assert.deepEqual(buildManualRequest("workflow-approve", context), {
    method: "POST",
    path: "/api/workflows/workflow-1/approve",
  });
});

test("buildManualRequest requires the context an action needs", () => {
  assert.throws(() => buildManualRequest("architect-run", emptyManualContext()), /Select a project first/);
  assert.throws(() => buildManualRequest("missing", emptyManualContext()), /Unknown manual request/);
});

test("readableManualActions includes available reads only", () => {
  const none = readableManualActions(emptyManualContext());
  assert.equal(none.every((action) => action.write === false && action.needs === "none"), true);
  const selected = readableManualActions({
    ...emptyManualContext(),
    projectId: "project-1",
    taskId: "task-1",
    workflowId: "workflow-1",
  });
  assert.equal(selected.some((action) => action.id === "compose-start-read"), true);
  assert.equal(selected.some((action) => action.id === "workflow-history"), true);
  assert.equal(selected.some((action) => action.write), false);
});

test("assertManualPath accepts local API paths and rejects others", () => {
  assert.equal(assertManualPath("/api/health"), "/api/health");
  assert.throws(() => assertManualPath("https://example.com/api/health"), /local \/api path/);
  assert.throws(() => assertManualPath("/api/../secret"), /local \/api path/);
  assert.deepEqual(parseCustomBody('{"all":true}'), { all: true });
  assert.equal(parseCustomBody("  "), undefined);
});
