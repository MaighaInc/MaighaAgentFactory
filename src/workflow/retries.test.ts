import assert from "node:assert/strict";
import test from "node:test";
import { decideWorkflowRetry, maxWorkflowRetries } from "./retries.js";

test("decideWorkflowRetry allows three retries and then requires human intervention", () => {
  assert.equal(maxWorkflowRetries, 3);
  assert.deepEqual(decideWorkflowRetry(0), {
    allowed: true,
    retryCount: 1,
    humanInterventionRequired: false,
  });
  assert.deepEqual(decideWorkflowRetry(2), {
    allowed: true,
    retryCount: 3,
    humanInterventionRequired: false,
  });
  assert.deepEqual(decideWorkflowRetry(3), {
    allowed: false,
    retryCount: 3,
    humanInterventionRequired: true,
  });
});
