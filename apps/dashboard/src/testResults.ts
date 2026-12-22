import { apiFetch } from "./auth";
export interface TestCaseResult {
  id: string;
  name: string;
  passed: boolean;
  actual: string;
}

export interface TestResultRecord {
  id: string;
  status: string;
  createdAt: string;
  passed: boolean;
  cases: TestCaseResult[];
}

function isTestCaseResult(value: unknown): value is TestCaseResult {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    typeof record.id === "string" &&
    typeof record.name === "string" &&
    typeof record.passed === "boolean" &&
    typeof record.actual === "string"
  );
}

function parseTestResultRun(value: unknown): TestResultRecord | null | undefined {
  if (typeof value !== "object" || value === null) {
    return undefined;
  }

  const record = value as Record<string, unknown>;
  if (
    typeof record.id !== "string" ||
    record.id === "" ||
    typeof record.status !== "string" ||
    typeof record.createdAt !== "string" ||
    typeof record.result !== "object" ||
    record.result === null
  ) {
    return undefined;
  }

  const testResults = (record.result as { testResults?: unknown }).testResults;
  if (testResults === null || testResults === undefined) {
    return null;
  }
  if (typeof testResults !== "object") {
    return undefined;
  }

  const results = testResults as Record<string, unknown>;
  if (typeof results.passed !== "boolean" || !Array.isArray(results.cases) || !results.cases.every(isTestCaseResult)) {
    return undefined;
  }

  return {
    id: record.id,
    status: record.status,
    createdAt: record.createdAt,
    passed: results.passed,
    cases: results.cases,
  };
}

export function parseTestResults(value: unknown): TestResultRecord[] {
  if (typeof value !== "object" || value === null) {
    throw new Error("Test result response was invalid.");
  }

  const runs = (value as { runs?: unknown }).runs;
  if (!Array.isArray(runs)) {
    throw new Error("Test result response was invalid.");
  }

  const parsed = runs.map(parseTestResultRun);
  if (parsed.some((entry) => entry === undefined)) {
    throw new Error("Test result response was invalid.");
  }

  return parsed.filter((entry): entry is TestResultRecord => entry !== null && entry !== undefined).reverse();
}

export function latestTestResult(results: TestResultRecord[]): TestResultRecord | null {
  return results[0] ?? null;
}

async function readErrorMessage(response: Response, fallback: string): Promise<string> {
  try {
    const body = (await response.json()) as { message?: unknown };
    if (typeof body.message === "string" && body.message !== "") {
      return body.message;
    }
  } catch {
    return fallback;
  }
  return fallback;
}

export async function fetchTaskTestResults(projectId: string, taskId: string): Promise<TestResultRecord[]> {
  const response = await apiFetch(
    `/api/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}/qa/execute`,
  );
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Test results failed with status ${response.status}.`));
  }
  return parseTestResults(await response.json());
}
