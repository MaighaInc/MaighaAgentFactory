import assert from "node:assert/strict";
import test from "node:test";
import { parseGithubBranch, parseGithubPullRequest } from "./githubPublication";

const branch = {
  projectId: "project-1",
  taskId: "task-1",
  branch: "feature/task-1",
  commit: "abc123",
  remoteUrl: "https://github.com/MaighaInc/maigha-factory-task-91-verify.git",
  createdAt: "2026-12-10T16:00:00.000Z",
  updatedAt: "2026-12-10T16:01:00.000Z",
};

const pullRequest = {
  projectId: "project-1",
  taskId: "task-1",
  number: 7,
  title: "Publish generated work for task task-1",
  htmlUrl: "https://github.com/MaighaInc/maigha-factory-task-91-verify/pull/7",
  state: "open",
  head: "feature/task-1",
  base: "main",
  commit: "abc123",
  createdAt: "2026-12-10T16:02:00.000Z",
  updatedAt: "2026-12-10T16:03:00.000Z",
};

test("parseGithubBranch reads a published feature branch", () => {
  const record = parseGithubBranch(branch);
  assert.equal(record.branch, "feature/task-1");
  assert.equal(record.commit, "abc123");
  assert.equal(record.remoteUrl, "https://github.com/MaighaInc/maigha-factory-task-91-verify.git");
});

test("parseGithubBranch keeps an updated publish time", () => {
  const record = parseGithubBranch({ ...branch, updatedAt: "2026-12-10T16:04:00.000Z" });
  assert.equal(record.updatedAt, "2026-12-10T16:04:00.000Z");
  assert.equal(record.taskId, "task-1");
});

test("parseGithubBranch rejects an invalid payload", () => {
  assert.throws(() => parseGithubBranch({ branch: "feature/task-1" }), /invalid/);
});

test("parseGithubPullRequest reads an open pull request", () => {
  const record = parseGithubPullRequest(pullRequest);
  assert.equal(record.number, 7);
  assert.equal(record.state, "open");
  assert.equal(record.head, "feature/task-1");
  assert.equal(record.base, "main");
});

test("parseGithubPullRequest keeps a closed pull request", () => {
  const record = parseGithubPullRequest({ ...pullRequest, state: "closed" });
  assert.equal(record.state, "closed");
  assert.equal(record.htmlUrl, "https://github.com/MaighaInc/maigha-factory-task-91-verify/pull/7");
});

test("parseGithubPullRequest rejects an invalid payload", () => {
  assert.throws(() => parseGithubPullRequest({ number: 7 }), /invalid/);
});
