import assert from "node:assert/strict";
import test from "node:test";
import type { AddressInfo } from "node:net";
import { loadConfig } from "./config.js";
import { createLogger } from "./logger.js";
import { startFactoryServer } from "./server.js";

async function withServer(
  run: (baseUrl: string) => Promise<void>,
): Promise<void> {
  const config = loadConfig({
    NODE_ENV: "test",
    LOG_LEVEL: "error",
    FACTORY_NAME: "Factory Test",
    API_HOST: "127.0.0.1",
    API_PORT: "3800",
  });
  const logger = createLogger(config.logLevel);
  const server = await startFactoryServer(config, logger, 0);

  try {
    const address = server.address() as AddressInfo;
    await run(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => {
        if (error) {
          reject(error);
          return;
        }
        resolve();
      });
    });
  }
}

test("GET /health returns ok status", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/health`);
    const body = (await response.json()) as {
      status: string;
      service: string;
      factoryName: string;
      time: string;
    };

    assert.equal(response.status, 200);
    assert.equal(response.headers.get("content-type"), "application/json; charset=utf-8");
    assert.equal(body.status, "ok");
    assert.equal(body.service, "maigha-agent-factory");
    assert.equal(body.factoryName, "Factory Test");
    assert.equal(Number.isNaN(Date.parse(body.time)), false);
  });
});

test("unknown routes return 404", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/missing`);
    const body = (await response.json()) as { error: string };

    assert.equal(response.status, 404);
    assert.equal(body.error, "not_found");
  });
});
