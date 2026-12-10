export const maxWorkflowRetries = 3;

export interface WorkflowRetryDecision {
  allowed: boolean;
  retryCount: number;
  humanInterventionRequired: boolean;
}

export function decideWorkflowRetry(retryCount: number): WorkflowRetryDecision {
  if (retryCount >= maxWorkflowRetries) {
    return {
      allowed: false,
      retryCount,
      humanInterventionRequired: true,
    };
  }

  return {
    allowed: true,
    retryCount: retryCount + 1,
    humanInterventionRequired: false,
  };
}
