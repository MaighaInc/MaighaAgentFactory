import assert from "node:assert/strict";
import test from "node:test";
import { formatGithubFlag, parseGithubRepository, parseGithubStatus } from "./githubRepository";

const linked = {
  projectId: "project-1",
  owner: "MaighaInc",
  name: "MaighaAgentFactory",
  fullName: "MaighaInc/MaighaAgentFactory",
  htmlUrl: "https://github.com/MaighaInc/MaighaAgentFactory",
  defaultBranch: "main",
  private: false,
  createdAt: "2026-12-10T16:00:00.000Z",
  updatedAt: "2026-12-10T16:01:00.000Z",
};

test("parseGithubStatus reads a ready GitHub connection", () => {
  const status = parseGithubStatus({
    owner: "MaighaInc",
    apiUrl: "https://api.github.com",
    tokenConfigured: true,
    login: "factory-user",
    ready: true,
  });
  assert.equal(status.login, "factory-user");
  assert.equal(status.ready, true);
  assert.equal(formatGithubFlag(status.tokenConfigured), "Yes");
});

test("parseGithubStatus accepts a missing login", () => {
  const status = parseGithubStatus({
    owner: "MaighaInc",
    apiUrl: "https://api.github.com",
    tokenConfigured: false,
    login: null,
    ready: false,
  });
  assert.equal(status.login, null);
  assert.equal(formatGithubFlag(status.ready), "No");
});

test("parseGithubRepository reads a linked repository", () => {
  const record = parseGithubRepository(linked);
  assert.equal(record.fullName, "MaighaInc/MaighaAgentFactory");
  assert.equal(record.defaultBranch, "main");
  assert.equal(formatGithubFlag(record.private), "No");
});

test("parseGithubRepository keeps a private repository", () => {
  const record = parseGithubRepository({ ...linked, private: true });
  assert.equal(record.private, true);
  assert.equal(formatGithubFlag(record.private), "Yes");
});

test("parseGithubRepository rejects an invalid payload", () => {
  assert.throws(() => parseGithubRepository({ owner: "MaighaInc" }), /invalid/);
});

test("parseGithubStatus rejects an invalid payload", () => {
  assert.throws(() => parseGithubStatus({ owner: "MaighaInc" }), /invalid/);
});
