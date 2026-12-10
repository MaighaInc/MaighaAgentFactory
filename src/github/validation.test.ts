import assert from "node:assert/strict";
import test from "node:test";
import {
  parseGithubCreate,
  parseGithubLink,
  repositoryNameForProject,
} from "./validation.js";

test("parseGithubLink accepts an owner and repository name", () => {
  assert.deepEqual(parseGithubLink({ owner: "MaighaInc", name: "MaighaAgentFactory" }), {
    owner: "MaighaInc",
    name: "MaighaAgentFactory",
  });
});

test("parseGithubLink rejects an invalid repository name", () => {
  assert.throws(() => parseGithubLink({ owner: "MaighaInc", name: "../secret" }), /repository name/);
});

test("parseGithubCreate defaults to a private repository", () => {
  assert.deepEqual(parseGithubCreate(undefined), { private: true });
  assert.deepEqual(parseGithubCreate({ name: "hello-factory", private: false }), {
    name: "hello-factory",
    private: false,
  });
});

test("repositoryNameForProject builds a safe repository name", () => {
  assert.equal(
    repositoryNameForProject({ id: "663c2789-d498-491d-9e34-b3679f8ef004", name: "Hello Factory" }),
    "maigha-hello-factory-663c2789",
  );
});
