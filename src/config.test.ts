import assert from "node:assert/strict";
import test from "node:test";
import { loadConfig } from "./config.js";

test("loadConfig uses defaults when environment values are absent", () => {
  const config = loadConfig({});

  assert.equal(config.nodeEnv, "development");
  assert.equal(config.logLevel, "info");
  assert.equal(config.factoryName, "Maigha AI Agent Factory");
});

test("loadConfig reads provided environment values", () => {
  const config = loadConfig({
    NODE_ENV: "test",
    LOG_LEVEL: "debug",
    FACTORY_NAME: "Factory Test",
  });

  assert.equal(config.nodeEnv, "test");
  assert.equal(config.logLevel, "debug");
  assert.equal(config.factoryName, "Factory Test");
});

test("loadConfig rejects an unknown log level", () => {
  assert.throws(() => loadConfig({ LOG_LEVEL: "verbose" }), /Invalid LOG_LEVEL/);
});
