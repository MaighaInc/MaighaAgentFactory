export const workflowStates = [
  "TASK_CREATED",
  "ARCHITECTURE",
  "DEVELOPMENT",
  "TESTING",
  "DOCKER_BUILD",
  "CONTAINER_TEST",
  "HUMAN_APPROVAL",
  "DEPLOYMENT",
  "COMPLETED",
] as const;

export type WorkflowState = (typeof workflowStates)[number];

export function isWorkflowState(value: string): value is WorkflowState {
  return (workflowStates as readonly string[]).includes(value);
}
