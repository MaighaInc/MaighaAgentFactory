import assert from "node:assert/strict";
import test from "node:test";
import { loadConfig } from "./config.js";

test("loadConfig uses defaults when environment values are absent", () => {
  const config = loadConfig({});

  assert.equal(config.nodeEnv, "development");
  assert.equal(config.logLevel, "info");
  assert.equal(config.factoryName, "Maigha AI Agent Factory");
  assert.equal(config.apiHost, "127.0.0.1");
  assert.equal(config.apiPort, 3800);
  assert.equal(config.databasePath, "data/factory.sqlite");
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

test("loadConfig rejects an invalid API port", () => {
  assert.throws(() => loadConfig({ API_PORT: "abc" }), /Invalid API_PORT/);
});
