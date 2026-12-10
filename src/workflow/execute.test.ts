import assert from "node:assert/strict";
import test from "node:test";
import { approvalBlocksAdvance } from "./approval.js";

test("workflow execution waits at HUMAN_APPROVAL until approval is recorded", () => {
  assert.equal(approvalBlocksAdvance("HUMAN_APPROVAL", "pending"), true);
  assert.equal(approvalBlocksAdvance("HUMAN_APPROVAL", "approved"), false);
});
