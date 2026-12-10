import assert from "node:assert/strict";
import test from "node:test";
import { createQaFailureReport, qaFailureReportRun, renderQaFailureReportMarkdown } from "./qa-report.js";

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

test("failure report records no defects when QA execution passed", () => {
  const report = createQaFailureReport(
    {
      passed: true,
      cases: [
        { id: "QA-1", name: "Generated package can start", passed: true, actual: "package.json includes node server.js." },
        {
          id: "QA-2",
          name: "Greeting is displayed",
          passed: true,
          actual: "HTTP 200 response includes Hello Maigha AI Factory.",
        },
      ],
    },
    plan,
  );

  assert.equal(report.passed, true);
  assert.equal(report.defectCount, 0);
  assert.equal(report.summary, "QA execution passed. No defects were found.");
  assert.equal(renderQaFailureReportMarkdown(report).includes("No defects were found."), true);
});

test("failure report stores defect-report.md", () => {
  const report = createQaFailureReport(
    {
      passed: false,
      cases: [
        {
          id: "QA-2",
          name: "Greeting is displayed",
          passed: false,
          actual: "HTTP 200 response does not include Hello Maigha AI Factory.",
        },
      ],
    },
    plan,
  );
  const run = qaFailureReportRun({
    taskId: "task-1",
    executionRunId: "execute-1",
    architecture: null,
    report,
    durationMs: 1,
  });
  const defectReport = run.outputArtifacts.find((artifact) => artifact.name === "defect-report.md");
  assert.equal(defectReport?.content.startsWith("# Defect report"), true);
  assert.equal(defectReport?.content.includes("QA-2: Greeting is displayed"), true);
});

test("failure report lists failed cases with expected and actual results", () => {
  const report = createQaFailureReport(
    {
      passed: false,
      cases: [
        { id: "QA-1", name: "Generated package can start", passed: true, actual: "package.json includes node server.js." },
        {
          id: "QA-2",
          name: "Greeting is displayed",
          passed: false,
          actual: "HTTP 200 response does not include Hello Maigha AI Factory.",
        },
      ],
    },
    plan,
  );

  assert.equal(report.passed, false);
  assert.equal(report.defectCount, 1);
  assert.equal(report.defects[0]?.caseId, "QA-2");
  assert.equal(report.defects[0]?.expected, "The response displays Hello Maigha AI Factory.");
  assert.equal(report.defects[0]?.actual.includes("does not include Hello Maigha AI Factory"), true);
  assert.equal(report.summary, "QA execution failed. 1 defect requires repair.");
  assert.equal(renderQaFailureReportMarkdown(report).includes("QA-2: Greeting is displayed"), true);
});
