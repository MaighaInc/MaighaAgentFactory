import assert from "node:assert/strict";
import test from "node:test";
import {
  approvalBlocksAdvance,
  canRecordApproval,
  isWorkflowApprovalStatus,
  maxApprovalReasonLength,
  parseApprovalReason,
} from "./approval.js";

test("approvalBlocksAdvance holds HUMAN_APPROVAL until the workflow is approved", () => {
  assert.equal(approvalBlocksAdvance("HUMAN_APPROVAL", "pending"), true);
  assert.equal(approvalBlocksAdvance("HUMAN_APPROVAL", "rejected"), true);
  assert.equal(approvalBlocksAdvance("HUMAN_APPROVAL", "approved"), false);
  assert.equal(approvalBlocksAdvance("CONTAINER_TEST", "none"), false);
});

test("canRecordApproval allows a decision only at HUMAN_APPROVAL", () => {
  assert.equal(canRecordApproval("HUMAN_APPROVAL"), true);
  assert.equal(canRecordApproval("DEPLOYMENT"), false);
  assert.equal(isWorkflowApprovalStatus("approved"), true);
  assert.equal(isWorkflowApprovalStatus("waiting"), false);
});

test("parseApprovalReason accepts an empty or trimmed reason", () => {
  assert.deepEqual(parseApprovalReason(undefined), { ok: true, reason: "" });
  assert.deepEqual(parseApprovalReason({}), { ok: true, reason: "" });
  assert.deepEqual(parseApprovalReason({ reason: "  Looks good.  " }), { ok: true, reason: "Looks good." });
});

test("parseApprovalReason rejects invalid reasons", () => {
  assert.equal(parseApprovalReason("text").ok, false);
  assert.equal(parseApprovalReason([]).ok, false);
  assert.equal(parseApprovalReason({ reason: 42 }).ok, false);
  assert.equal(parseApprovalReason({ reason: "x".repeat(maxApprovalReasonLength + 1) }).ok, false);
  assert.equal(parseApprovalReason({ reason: "x".repeat(maxApprovalReasonLength) }).ok, true);
});
