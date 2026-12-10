import assert from "node:assert/strict";
import test from "node:test";
import { parseHealthResponse } from "./health";

test("parseHealthResponse accepts a valid health payload", () => {
  const health = parseHealthResponse({
    status: "ok",
    service: "maigha-agent-factory",
    factoryName: "Maigha AI Agent Factory",
    time: "2026-12-10T07:00:00.000Z",
  });

  assert.equal(health.status, "ok");
  assert.equal(health.factoryName, "Maigha AI Agent Factory");
});

test("parseHealthResponse rejects a payload that is not ok", () => {
  assert.throws(
    () =>
      parseHealthResponse({
        status: "down",
        service: "maigha-agent-factory",
        factoryName: "Maigha AI Agent Factory",
        time: "2026-12-10T07:00:00.000Z",
      }),
    /did not report ok/,
  );
});
