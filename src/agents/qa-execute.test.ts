import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { executeQaTestPlan } from "./qa-execute.js";

const plan = {
  summary: "Verify the generated Hello World application displays Hello Maigha AI Factory.",
  cases: [
    {
      id: "QA-1",
      name: "Generated package can start",
      check: "Confirm package.json defines a start script that runs server.js.",
      expected: "package.json includes node server.js.",
    },
    {
      id: "QA-2",
      name: "Greeting is displayed",
      check: "Start the generated application and request the home page.",
      expected: "The response displays Hello Maigha AI Factory.",
    },
  ],
};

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

function writeApplication(directory: string, greeting: string): void {
  writeFileSync(
    join(directory, "package.json"),
    JSON.stringify({ name: "hello-maigha-factory", scripts: { start: "node server.js" } }),
  );
  writeFileSync(
    join(directory, "server.js"),
    [
      'import { createServer } from "node:http";',
      "const server = createServer((_request, response) => {",
      '  response.writeHead(200, { "content-type": "text/html; charset=utf-8" });',
      `  response.end(${JSON.stringify(`<h1>${greeting}</h1>`)});`,
      "});",
      'server.listen(Number(process.env.PORT ?? "3802"), "127.0.0.1");',
      "",
    ].join("\n"),
  );
}

test("QA execution passes the generated Hello World application", async () => {
  const directory = mkdtempSync(join(tmpdir(), "maigha-qa-execute-"));
  try {
    writeApplication(directory, "Hello Maigha AI Factory");
    const result = await executeQaTestPlan(directory, plan, await freePort());
    assert.equal(result.passed, true);
    assert.equal(result.cases.length, 2);
    assert.equal(result.cases.every((item) => item.passed), true);
    assert.equal(result.cases[1]?.actual.includes("Hello Maigha AI Factory"), true);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("QA execution records a failed greeting check", async () => {
  const directory = mkdtempSync(join(tmpdir(), "maigha-qa-execute-"));
  try {
    writeApplication(directory, "Hello elsewhere");
    const result = await executeQaTestPlan(directory, plan, await freePort());
    assert.equal(result.passed, false);
    assert.equal(result.cases[0]?.passed, true);
    assert.equal(result.cases[1]?.passed, false);
    assert.equal(result.cases[1]?.actual.includes("does not include Hello Maigha AI Factory"), true);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
