import type { AgentRunResult, ArchitectureDocument } from "./architect.js";

export const qaRepairAgentId = "qa-repair";
export const maxRepairCycles = 3;

export interface RepairAttempt {
  cycle: number;
  passed: boolean;
  defectCount: number;
}

export interface RepairCycleResult {
  passed: boolean;
  cyclesUsed: number;
  humanInterventionRequired: boolean;
  attempts: RepairAttempt[];
}

export async function runControlledRepairCycles(input: {
  alreadyUsed: number;
  execute: () => Promise<{ passed: boolean; defectCount: number }>;
  repair: () => Promise<boolean>;
}): Promise<RepairCycleResult> {
  let cyclesUsed = input.alreadyUsed;
  const attempts: RepairAttempt[] = [];
  let latest = await input.execute();
  attempts.push({ cycle: cyclesUsed, passed: latest.passed, defectCount: latest.defectCount });

  while (!latest.passed && cyclesUsed < maxRepairCycles) {
    cyclesUsed += 1;
    const repaired = await input.repair();
    if (!repaired) {
      return {
        passed: false,
        cyclesUsed,
        humanInterventionRequired: true,
        attempts,
      };
    }

    latest = await input.execute();
    attempts.push({ cycle: cyclesUsed, passed: latest.passed, defectCount: latest.defectCount });
  }

  return {
    passed: latest.passed,
    cyclesUsed,
    humanInterventionRequired: !latest.passed,
    attempts,
  };
}

export function renderRepairCycleMarkdown(result: RepairCycleResult): string {
  const attempts = result.attempts.flatMap((attempt) => [
    `### Cycle ${attempt.cycle}`,
    "",
    `- Passed: ${attempt.passed ? "yes" : "no"}`,
    `- Defects: ${attempt.defectCount}`,
    "",
  ]);

  return [
    "# Repair cycles",
    "",
    `Passed: ${result.passed ? "yes" : "no"}`,
    `Cycles used: ${result.cyclesUsed}`,
    `Human intervention required: ${result.humanInterventionRequired ? "yes" : "no"}`,
    "",
    ...attempts,
  ].join("\n");
}

export function qaRepairCycleRun(input: {
  taskId: string;
  architecture: ArchitectureDocument | null;
  result: RepairCycleResult;
  durationMs: number;
}): AgentRunResult {
  return {
    taskId: input.taskId,
    agentId: qaRepairAgentId,
    status: input.result.passed ? "succeeded" : "failed",
    inputReferences: [`task:${input.taskId}`],
    outputArtifacts: [
      { name: "repair-cycles.json", content: JSON.stringify(input.result, null, 2) },
      { name: "repair-cycles.md", content: renderRepairCycleMarkdown(input.result) },
    ],
    architecture: input.architecture,
    repairCycle: input.result,
    errors: input.result.humanInterventionRequired ? ["Automated repair stopped and needs human intervention."] : [],
    durationMs: input.durationMs,
    modelUsage: null,
  };
}
