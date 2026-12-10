import assert from "node:assert/strict";
import test from "node:test";
import { parseProject, parseProjectList } from "./projects";

const sample = {
  id: "project-1",
  name: "Hello Factory",
  description: "Build a Hello World web application.",
  status: "draft",
  createdAt: "2026-12-10T07:00:00.000Z",
  updatedAt: "2026-12-10T07:00:00.000Z",
};

test("parseProject accepts a project record", () => {
  const project = parseProject(sample);
  assert.equal(project.name, "Hello Factory");
});

test("parseProjectList accepts a project collection", () => {
  const projects = parseProjectList({ projects: [sample] });
  assert.equal(projects.length, 1);
  assert.equal(projects[0]?.id, "project-1");
});

test("parseProjectList rejects an invalid collection", () => {
  assert.throws(() => parseProjectList({ projects: [{ name: "Missing fields" }] }), /invalid/);
});
