import assert from "node:assert/strict";
import test from "node:test";
import {
  formatWorkflowHistoryEvent,
  parseWorkflowHistory,
  parseWorkflowHistoryEvent,
} from "./workflowHistory";

const created = {
  id: "event-1",
  workflowId: "workflow-1",
  event: "created",
  fromState: "TASK_CREATED",
  toState: "TASK_CREATED",
  detail: "Workflow created.",
  createdAt: "2026-12-10T17:50:00.000Z",
};

const advanced = {
  ...created,
  id: "event-2",
  event: "advanced",
  fromState: "TASK_CREATED",
  toState: "ARCHITECTURE",
  detail: "Workflow advanced.",
  createdAt: "2026-12-10T17:50:01.000Z",
};

test("parseWorkflowHistoryEvent reads a created event", () => {
  const record = parseWorkflowHistoryEvent(created);
  assert.equal(record.event, "created");
  assert.equal(formatWorkflowHistoryEvent(record.event), "Created");
});

test("parseWorkflowHistory keeps recorded order", () => {
  const history = parseWorkflowHistory({ workflowId: "workflow-1", events: [created, advanced] });
  assert.deepEqual(
    history.events.map((item) => item.event),
    ["created", "advanced"],
  );
  assert.equal(history.events[1]?.toState, "ARCHITECTURE");
});

test("parseWorkflowHistory accepts an empty event list", () => {
  assert.deepEqual(parseWorkflowHistory({ workflowId: "workflow-1", events: [] }).events, []);
});

test("formatWorkflowHistoryEvent labels retry, recovery, and approval events", () => {
  assert.equal(formatWorkflowHistoryEvent("retried"), "Retried");
  assert.equal(formatWorkflowHistoryEvent("retry_limit_reached"), "Retry limit reached");
  assert.equal(formatWorkflowHistoryEvent("timed_out"), "Timed out");
  assert.equal(formatWorkflowHistoryEvent("recovered"), "Recovered");
  assert.equal(formatWorkflowHistoryEvent("approval_requested"), "Approval requested");
  assert.equal(formatWorkflowHistoryEvent("approved"), "Approved");
  assert.equal(formatWorkflowHistoryEvent("rejected"), "Rejected");
  assert.equal(formatWorkflowHistoryEvent("advanced"), "Advanced");
});

test("parseWorkflowHistoryEvent rejects an invalid payload", () => {
  assert.throws(() => parseWorkflowHistoryEvent({ id: "event-1" }), /invalid/);
});

test("parseWorkflowHistory rejects an invalid collection", () => {
  assert.throws(() => parseWorkflowHistory({ workflowId: "workflow-1", events: [{ id: "event-1" }] }), /invalid/);
});
