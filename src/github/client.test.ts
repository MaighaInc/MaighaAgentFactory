import assert from "node:assert/strict";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import test from "node:test";
import { loadConfig } from "../config.js";
import {
  createGithubPullRequest,
  describeGithubStatus,
  getGithubRepository,
  listGithubRepositories,
} from "./client.js";

test("GitHub client reads status and repositories without returning the token", async () => {
  const server = createServer((request, response) => {
    response.writeHead(200, { "content-type": "application/json" });
    if (request.url === "/user") {
      response.end(JSON.stringify({ login: "factory-user" }));
      return;
    }
    if (request.url?.startsWith("/orgs/MaighaInc/repos")) {
      response.end(
        JSON.stringify([
          {
            name: "MaighaAgentFactory",
            full_name: "MaighaInc/MaighaAgentFactory",
            html_url: "https://github.com/MaighaInc/MaighaAgentFactory",
            default_branch: "main",
            private: false,
            owner: { login: "MaighaInc" },
          },
        ]),
      );
      return;
    }
    response.end(
      JSON.stringify({
        name: "MaighaAgentFactory",
        full_name: "MaighaInc/MaighaAgentFactory",
        html_url: "https://github.com/MaighaInc/MaighaAgentFactory",
        default_branch: "main",
        private: false,
        owner: { login: "MaighaInc" },
      }),
    );
  });

  await new Promise<void>((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve());
  });

  try {
    const address = server.address() as AddressInfo;
    const config = loadConfig({
      GITHUB_TOKEN: "secret-token",
      GITHUB_API_URL: `http://127.0.0.1:${address.port}`,
    });
    const status = await describeGithubStatus(config);
    const repositories = await listGithubRepositories(config);
    const repository = await getGithubRepository(config, "MaighaInc", "MaighaAgentFactory");

    assert.equal(status.login, "factory-user");
    assert.equal(status.ready, true);
    assert.equal(JSON.stringify(status).includes("secret-token"), false);
    assert.equal(repositories[0]?.fullName, "MaighaInc/MaighaAgentFactory");
    assert.equal(repository.name, "MaighaAgentFactory");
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
});

test("GitHub client creates a pull request without returning the token", async () => {
  const server = createServer((request, response) => {
    response.writeHead(201, { "content-type": "application/json" });
    if (request.method === "POST" && request.url === "/repos/MaighaInc/MaighaAgentFactory/pulls") {
      response.end(
        JSON.stringify({
          number: 7,
          title: "Publish generated work for task task-1",
          html_url: "https://github.com/MaighaInc/MaighaAgentFactory/pull/7",
          state: "open",
          head: { ref: "feature/task-1" },
          base: { ref: "main" },
        }),
      );
      return;
    }
    response.end(JSON.stringify({}));
  });

  await new Promise<void>((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve());
  });

  try {
    const address = server.address() as AddressInfo;
    const config = loadConfig({
      GITHUB_TOKEN: "secret-token",
      GITHUB_API_URL: `http://127.0.0.1:${address.port}`,
    });
    const pullRequest = await createGithubPullRequest(config, "MaighaInc", "MaighaAgentFactory", {
      title: "Publish generated work for task task-1",
      head: "feature/task-1",
      base: "main",
      body: "Generated application work.",
    });
    assert.equal(pullRequest.number, 7);
    assert.equal(pullRequest.head, "feature/task-1");
    assert.equal(pullRequest.base, "main");
    assert.equal(JSON.stringify(pullRequest).includes("secret-token"), false);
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
});
