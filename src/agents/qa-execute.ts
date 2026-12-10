import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { AgentRunResult, ArchitectureDocument } from "./architect.js";
import type { QaTestCase, QaTestPlan } from "./qa.js";
import { runWorkspaceApplication } from "../projects/run-workspace.js";

export const qaExecuteAgentId = "qa-execute";

export interface QaCaseResult {
  id: string;
  name: string;
  passed: boolean;
  actual: string;
}

export interface QaExecutionResult {
  passed: boolean;
  cases: QaCaseResult[];
}

function caseText(testCase: QaTestCase): string {
  return `${testCase.name} ${testCase.check} ${testCase.expected}`.toLowerCase();
}

function checksPackage(testCase: QaTestCase): boolean {
  const text = caseText(testCase);
  return text.includes("package.json") || text.includes("node server.js") || text.includes("start script");
}

function checksResponse(testCase: QaTestCase): boolean {
  const text = caseText(testCase);
  return (
    text.includes("home page") ||
    text.includes("greeting") ||
    text.includes("response") ||
    text.includes("displays") ||
    text.includes("hello maigha ai factory")
  );
}

function expectedPhrase(expected: string): string | undefined {
  const quoted = /"([^"]+)"/.exec(expected);
  if (quoted?.[1]) {
    return quoted[1];
  }
  if (expected.includes("Hello Maigha AI Factory")) {
    return "Hello Maigha AI Factory";
  }
  if (expected.includes("node server.js")) {
    return "node server.js";
  }
  return undefined;
}

function evaluatePackage(testCase: QaTestCase, workspacePath: string): QaCaseResult {
  const packagePath = join(workspacePath, "package.json");
  if (!existsSync(packagePath)) {
    return { id: testCase.id, name: testCase.name, passed: false, actual: "package.json is missing." };
  }

  const content = readFileSync(packagePath, "utf8");
  const phrase = expectedPhrase(testCase.expected) ?? "node server.js";
  const passed = content.includes(phrase);
  return {
    id: testCase.id,
    name: testCase.name,
    passed,
    actual: passed ? `package.json includes ${phrase}.` : `package.json does not include ${phrase}.`,
  };
}

function evaluateResponse(
  testCase: QaTestCase,
  run: { statusCode: number; body: string } | { error: string },
): QaCaseResult {
  if ("error" in run) {
    return { id: testCase.id, name: testCase.name, passed: false, actual: run.error };
  }

  const phrase = expectedPhrase(testCase.expected) ?? "Hello Maigha AI Factory";
  const passed = run.statusCode === 200 && run.body.includes(phrase);
  return {
    id: testCase.id,
    name: testCase.name,
    passed,
    actual: passed
      ? `HTTP ${run.statusCode} response includes ${phrase}.`
      : `HTTP ${run.statusCode} response does not include ${phrase}.`,
  };
}

export async function executeQaTestPlan(
  workspacePath: string,
  plan: QaTestPlan,
  port: number,
): Promise<QaExecutionResult> {
  const needsResponse = plan.cases.some((testCase) => checksResponse(testCase) && !checksPackage(testCase));
  let run: { statusCode: number; body: string } | { error: string } | undefined;

  if (needsResponse) {
    try {
      const result = await runWorkspaceApplication(workspacePath, port);
      run = { statusCode: result.statusCode, body: result.body };
    } catch (error: unknown) {
      run = { error: error instanceof Error ? error.message : "Generated application failed to run." };
    }
  }

  const cases = plan.cases.map((testCase) => {
    if (checksPackage(testCase)) {
      return evaluatePackage(testCase, workspacePath);
    }
    if (checksResponse(testCase)) {
      return evaluateResponse(testCase, run ?? { error: "Generated application was not started." });
    }
    return {
      id: testCase.id,
      name: testCase.name,
      passed: false,
      actual: "No executable check is defined for this case.",
    };
  });

  return {
    passed: cases.every((item) => item.passed),
    cases,
  };
}

export function renderQaExecutionMarkdown(result: QaExecutionResult): string {
  const cases = result.cases.flatMap((item) => [
    `### ${item.id}: ${item.name}`,
    "",
    `- Result: ${item.passed ? "passed" : "failed"}`,
    `- Actual: ${item.actual}`,
    "",
  ]);

  return [
    "# Test results",
    "",
    `Overall: ${result.passed ? "passed" : "failed"}`,
    "",
    ...cases,
  ].join("\n");
}

export function qaExecutionRun(input: {
  taskId: string;
  qaRunId: string;
  architecture: ArchitectureDocument | null;
  execution: QaExecutionResult;
  durationMs: number;
}): AgentRunResult {
  return {
    taskId: input.taskId,
    agentId: qaExecuteAgentId,
    status: "succeeded",
    inputReferences: [`task:${input.taskId}`, `qa-run:${input.qaRunId}`],
    outputArtifacts: [
      { name: "test-results.json", content: JSON.stringify(input.execution, null, 2) },
      { name: "test-results.md", content: renderQaExecutionMarkdown(input.execution) },
      { name: "test-report.json", content: JSON.stringify(input.execution, null, 2) },
    ],
    architecture: input.architecture,
    testResults: input.execution,
    errors: [],
    durationMs: input.durationMs,
    modelUsage: null,
  };
}
