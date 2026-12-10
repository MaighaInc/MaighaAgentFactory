import type { FactoryConfig } from "../config.js";
import type { ProjectStore } from "../projects/store.js";
import { runWorkflowGraph } from "./graph.js";
import type { WorkflowExecutionResult } from "./stages.js";

export type { WorkflowExecutionResult, WorkflowExecutionStep } from "./stages.js";

export async function executeWorkflow(
  projects: ProjectStore,
  config: FactoryConfig,
  workflowId: string,
): Promise<WorkflowExecutionResult | undefined> {
  return runWorkflowGraph(projects, config, workflowId);
}
