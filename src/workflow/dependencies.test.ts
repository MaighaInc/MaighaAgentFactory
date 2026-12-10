import assert from "node:assert/strict";
import test from "node:test";
import { canAdvance, dependencyFor, parseAdvanceTarget } from "./dependencies.js";

test("ARCHITECTURE depends on TASK_CREATED and DEVELOPMENT depends on ARCHITECTURE", () => {
  assert.deepEqual(dependencyFor("ARCHITECTURE"), {
    state: "ARCHITECTURE",
    dependsOn: "TASK_CREATED",
    nextState: "DEVELOPMENT",
  });
  assert.deepEqual(dependencyFor("DEVELOPMENT"), {
    state: "DEVELOPMENT",
    dependsOn: "ARCHITECTURE",
    nextState: "TESTING",
  });
});

test("canAdvance allows only the next workflow state", () => {
  assert.equal(canAdvance("TASK_CREATED", "ARCHITECTURE"), true);
  assert.equal(canAdvance("TASK_CREATED", "TESTING"), false);
  assert.equal(canAdvance("COMPLETED", "COMPLETED"), false);
});

test("parseAdvanceTarget rejects a skipped workflow state", () => {
  assert.equal(parseAdvanceTarget("TASK_CREATED", { state: "TESTING" }), "blocked");
  assert.equal(parseAdvanceTarget("TASK_CREATED", { state: "ARCHITECTURE" }), "ARCHITECTURE");
  assert.equal(parseAdvanceTarget("TASK_CREATED", {}), "ARCHITECTURE");
});
