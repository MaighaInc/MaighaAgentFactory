import { randomUUID } from "node:crypto";
import type { ExecutionIdentity, ProjectRecord, WorkflowRecord } from "../projects/store.js";

// Identity attached to every agent run that a workflow stage creates.
// Workflows are started by a user; the run carries the workflow id, project
// tenant context, and the workflow permission scope.
export function workflowRunIdentity(workflow: WorkflowRecord, project: ProjectRecord): ExecutionIdentity {
  return {
    executionId: randomUUID(),
    workflowId: workflow.id,
    organizationId: project.organizationId,
    workspaceId: project.workspaceId,
    initiatingUserId: workflow.submittedBy === "" ? null : workflow.submittedBy,
    serviceIdentityId: null,
    grantedPermissions: ["workflow:execute"],
  };
}
