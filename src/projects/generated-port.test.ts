import assert from "node:assert/strict";
import { createServer, type AddressInfo } from "node:net";
import test from "node:test";
import { withGeneratedAppPort } from "./generated-port.js";

async function freePort(): Promise<number> {
  const server = createServer();
  await new Promise<void>((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve());
  });
  const address = server.address() as AddressInfo;
  await new Promise<void>((resolve, reject) => {
    server.close((error) => {
      if (error) {
        reject(error);
        return;
      }
      resolve();
    });
  });
  return address.port;
}

test("withGeneratedAppPort gives overlapping runs different ports", async () => {
  const preferred = await freePort();
  const seen: number[] = [];

  await Promise.all([
    withGeneratedAppPort(preferred, async (port) => {
      seen.push(port);
      await new Promise((resolve) => setTimeout(resolve, 80));
    }),
    withGeneratedAppPort(preferred, async (port) => {
      seen.push(port);
      await new Promise((resolve) => setTimeout(resolve, 80));
    }),
  ]);

  assert.equal(seen.length, 2);
  assert.equal(new Set(seen).size, 2);
  assert.equal(seen.includes(preferred), true);

  const reused = await withGeneratedAppPort(preferred, async (port) => port);
  assert.equal(reused, preferred);
});
