import { Annotation, END, START, StateGraph } from "@langchain/langgraph";
import type { FactoryConfig } from "../config.js";
import type { ProjectStore } from "../projects/store.js";
import type { WorkflowState } from "./states.js";
import {
  createWorkflowExecutionContext,
  failWorkflowExecution,
  finishWorkflowExecution,
  prepareWorkflowExecution,
  runArchitectureStage,
  runContainerTestStage,
  runDeploymentStage,
  runDevelopmentStage,
  runDockerBuildStage,
  runHumanApprovalStage,
  runTestingStage,
  type WorkflowExecutionContext,
  type WorkflowExecutionResult,
} from "./stages.js";

export const workflowGraphNodeNames = [
  "prepare",
  "architecture",
  "development",
  "testing",
  "docker_build",
  "container_test",
  "human_approval",
  "deployment",
  "finish",
] as const;

export type WorkflowGraphRoute =
  | "architecture"
  | "development"
  | "testing"
  | "docker_build"
  | "container_test"
  | "human_approval"
  | "deployment"
  | "finish";

const WorkflowGraphState = Annotation.Root({
  context: Annotation<WorkflowExecutionContext>(),
  result: Annotation<WorkflowExecutionResult | undefined>(),
});

const routeTargets: Record<WorkflowGraphRoute, WorkflowGraphRoute> = {
  architecture: "architecture",
  development: "development",
  testing: "testing",
  docker_build: "docker_build",
  container_test: "container_test",
  human_approval: "human_approval",
  deployment: "deployment",
  finish: "finish",
};

function contextOf(state: typeof WorkflowGraphState.State): WorkflowExecutionContext {
  return state.context;
}

export function routeWorkflowGraph(state: {
  context: WorkflowExecutionContext;
  result?: WorkflowExecutionResult | undefined;
}): WorkflowGraphRoute {
  const context = state.context;
  if (context.result || state.result) {
    return "finish";
  }

  const routes: Partial<Record<WorkflowState, WorkflowGraphRoute>> = {
    ARCHITECTURE: "architecture",
    DEVELOPMENT: "development",
    TESTING: "testing",
    DOCKER_BUILD: "docker_build",
    CONTAINER_TEST: "container_test",
    HUMAN_APPROVAL: "human_approval",
    DEPLOYMENT: "deployment",
  };

  return routes[context.workflow.state] ?? "finish";
}

export function createWorkflowGraph() {
  return new StateGraph(WorkflowGraphState)
    .addNode("prepare", (state) => {
      const context = contextOf(state);
      prepareWorkflowExecution(context);
      return { context, result: context.result };
    })
    .addNode("architecture", async (state) => {
      const context = contextOf(state);
      await runArchitectureStage(context);
      return { context, result: context.result };
    })
    .addNode("development", async (state) => {
      const context = contextOf(state);
      await runDevelopmentStage(context);
      return { context, result: context.result };
    })
    .addNode("testing", async (state) => {
      const context = contextOf(state);
      await runTestingStage(context);
      return { context, result: context.result };
    })
    .addNode("docker_build", async (state) => {
      const context = contextOf(state);
      await runDockerBuildStage(context);
      return { context, result: context.result };
    })
    .addNode("container_test", async (state) => {
      const context = contextOf(state);
      await runContainerTestStage(context);
      return { context, result: context.result };
    })
    .addNode("human_approval", (state) => {
      const context = contextOf(state);
      runHumanApprovalStage(context);
      return { context, result: context.result };
    })
    .addNode("deployment", (state) => {
      const context = contextOf(state);
      runDeploymentStage(context);
      return { context, result: context.result };
    })
    .addNode("finish", (state) => {
      const context = contextOf(state);
      const result = finishWorkflowExecution(context);
      context.result = result;
      return { context, result };
    })
    .addEdge(START, "prepare")
    .addConditionalEdges("prepare", routeWorkflowGraph, routeTargets)
    .addConditionalEdges("architecture", routeWorkflowGraph, routeTargets)
    .addConditionalEdges("development", routeWorkflowGraph, routeTargets)
    .addConditionalEdges("testing", routeWorkflowGraph, routeTargets)
    .addConditionalEdges("docker_build", routeWorkflowGraph, routeTargets)
    .addConditionalEdges("container_test", routeWorkflowGraph, routeTargets)
    .addConditionalEdges("human_approval", routeWorkflowGraph, routeTargets)
    .addConditionalEdges("deployment", routeWorkflowGraph, routeTargets)
    .addEdge("finish", END)
    .compile();
}

const workflowGraph = createWorkflowGraph();

export async function runWorkflowGraph(
  projects: ProjectStore,
  config: FactoryConfig,
  workflowId: string,
): Promise<WorkflowExecutionResult | undefined> {
  const context = createWorkflowExecutionContext(projects, config, workflowId);
  if (!context) {
    return undefined;
  }

  try {
    const output = await workflowGraph.invoke({ context, result: undefined });
    return output.result ?? finishWorkflowExecution(context);
  } catch (error: unknown) {
    return failWorkflowExecution(context, error);
  }
}
