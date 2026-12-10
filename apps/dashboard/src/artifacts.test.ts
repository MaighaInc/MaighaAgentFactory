import assert from "node:assert/strict";
import test from "node:test";
import { collectGeneratedArtifacts, parseRunArtifacts, parseWorkspace } from "./artifacts";

test("parseWorkspace accepts generated workspace files", () => {
  const workspace = parseWorkspace({
    workspacePath: "data/workspaces/project-1/task-1",
    files: [{ path: "server.js", content: "console.log('Hello Maigha AI Factory');" }],
  });
  assert.equal(workspace.files[0]?.path, "server.js");
});

test("parseWorkspace rejects an invalid listing", () => {
  assert.throws(() => parseWorkspace({ files: [{ path: "server.js" }] }), /invalid/);
});

test("parseRunArtifacts reads stored agent output artifacts", () => {
  const artifacts = parseRunArtifacts({
    runs: [
      {
        agentId: "architect",
        result: {
          outputArtifacts: [{ name: "architecture.md", content: "# Architecture" }],
        },
      },
    ],
  });
  assert.equal(artifacts[0]?.name, "architecture.md");
  assert.equal(artifacts[0]?.source, "architect");
});

test("collectGeneratedArtifacts keeps architecture and prefers workspace files", () => {
  const artifacts = collectGeneratedArtifacts(
    [
      { path: "server.js", content: "workspace server" },
      { path: "package.json", content: "{}" },
    ],
    [
      { name: "architecture.md", content: "# Architecture", source: "architect" },
      { name: "server.js", content: "generated server", source: "developer" },
    ],
  );

  assert.deepEqual(
    artifacts.map((artifact) => artifact.name),
    ["architecture.md", "package.json", "server.js"],
  );
  assert.equal(artifacts[0]?.source, "architect");
  assert.equal(artifacts[2]?.content, "workspace server");
  assert.equal(artifacts[2]?.source, "workspace");
});
