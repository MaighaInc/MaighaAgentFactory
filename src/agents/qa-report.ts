import type { AgentRunResult, ArchitectureDocument } from "./architect.js";
import type { QaExecutionResult } from "./qa-execute.js";
import type { QaTestPlan } from "./qa.js";

export const qaReportAgentId = "qa-report";

export interface QaDefect {
  caseId: string;
  name: string;
  expected: string;
  actual: string;
  severity: "high";
}

export interface QaFailureReport {
  summary: string;
  passed: boolean;
  defectCount: number;
  defects: QaDefect[];
}

export function createQaFailureReport(execution: QaExecutionResult, plan: QaTestPlan | null): QaFailureReport {
  const defects = execution.cases
    .filter((item) => !item.passed)
    .map((item) => ({
      caseId: item.id,
      name: item.name,
      expected: plan?.cases.find((testCase) => testCase.id === item.id)?.expected ?? "The case should pass.",
      actual: item.actual,
      severity: "high" as const,
    }));

  return {
    summary:
      defects.length === 0
        ? "QA execution passed. No defects were found."
        : `QA execution failed. ${defects.length} defect${defects.length === 1 ? " requires" : "s require"} repair.`,
    passed: defects.length === 0,
    defectCount: defects.length,
    defects,
  };
}

export function renderQaFailureReportMarkdown(report: QaFailureReport): string {
  const defects =
    report.defects.length === 0
      ? ["No defects were found.", ""]
      : report.defects.flatMap((defect) => [
          `### ${defect.caseId}: ${defect.name}`,
          "",
          `- Expected: ${defect.expected}`,
          `- Actual: ${defect.actual}`,
          `- Severity: ${defect.severity}`,
          "",
        ]);

  return ["# Failure report", "", "## Summary", "", report.summary, "", "## Defects", "", ...defects].join("\n");
}

export function renderQaDefectReportMarkdown(report: QaFailureReport): string {
  return renderQaFailureReportMarkdown(report).replace("# Failure report", "# Defect report");
}

export function qaFailureReportRun(input: {
  taskId: string;
  executionRunId: string;
  architecture: ArchitectureDocument | null;
  report: QaFailureReport;
  durationMs: number;
}): AgentRunResult {
  return {
    taskId: input.taskId,
    agentId: qaReportAgentId,
    status: "succeeded",
    inputReferences: [`task:${input.taskId}`, `qa-execute-run:${input.executionRunId}`],
    outputArtifacts: [
      { name: "failure-report.json", content: JSON.stringify(input.report, null, 2) },
      { name: "failure-report.md", content: renderQaFailureReportMarkdown(input.report) },
      { name: "defect-report.md", content: renderQaDefectReportMarkdown(input.report) },
    ],
    architecture: input.architecture,
    failureReport: input.report,
    errors: [],
    durationMs: input.durationMs,
    modelUsage: null,
  };
}
