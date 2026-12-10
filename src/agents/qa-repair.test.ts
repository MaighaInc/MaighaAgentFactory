import assert from "node:assert/strict";
import test from "node:test";
import { runControlledRepairCycles } from "./qa-repair.js";

test("repair cycles stop after the defect is repaired", async () => {
  let passed = false;
  let repairs = 0;
  const result = await runControlledRepairCycles({
    alreadyUsed: 0,
    execute: async () => ({ passed, defectCount: passed ? 0 : 1 }),
    repair: async () => {
      repairs += 1;
      passed = true;
      return true;
    },
  });

  assert.equal(result.passed, true);
  assert.equal(result.cyclesUsed, 1);
  assert.equal(result.humanInterventionRequired, false);
  assert.equal(repairs, 1);
  assert.equal(result.attempts.length, 2);
});

test("repair cycles stop after three failed repairs and request human intervention", async () => {
  let repairs = 0;
  const result = await runControlledRepairCycles({
    alreadyUsed: 0,
    execute: async () => ({ passed: false, defectCount: 1 }),
    repair: async () => {
      repairs += 1;
      return true;
    },
  });

  assert.equal(result.passed, false);
  assert.equal(result.cyclesUsed, 3);
  assert.equal(result.humanInterventionRequired, true);
  assert.equal(repairs, 3);
});

test("repair cycles do not repair an application that already passes", async () => {
  let repairs = 0;
  const result = await runControlledRepairCycles({
    alreadyUsed: 0,
    execute: async () => ({ passed: true, defectCount: 0 }),
    repair: async () => {
      repairs += 1;
      return true;
    },
  });

  assert.equal(result.passed, true);
  assert.equal(result.cyclesUsed, 0);
  assert.equal(result.humanInterventionRequired, false);
  assert.equal(repairs, 0);
});
