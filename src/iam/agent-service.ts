import type {
  CreateProvisionedAgentInput,
  ProjectStore,
  ProvisionedAgentRecord,
  ProvisionedAgentType,
  UpdateProvisionedAgentInput,
} from "../projects/store.js";

export const knownAgentPermissions = [
  "project:read",
  "llm:invoke",
  "workspace:write",
  "process:run",
  "docker:build",
] as const;

export type KnownAgentPermission = (typeof knownAgentPermissions)[number];

export const agentTemplates: Record<
  ProvisionedAgentType,
  { name: string; description: string; permissions: KnownAgentPermission[] }
> = {
  architect: {
    name: "Architect Agent",
    description: "Turns a task into an architecture and artifact plan.",
    permissions: ["project:read", "llm:invoke", "workspace:write"],
  },
  developer: {
    name: "Developer Agent",
    description: "Generates application files from the architecture.",
    permissions: ["project:read", "llm:invoke", "workspace:write", "process:run"],
  },
  qa: {
    name: "QA Agent",
    description: "Creates a test plan and test files for generated applications.",
    permissions: ["project:read", "llm:invoke", "workspace:write", "process:run"],
  },
  devops: {
    name: "DevOps Agent",
    description: "Generates Docker and deployment files.",
    permissions: ["project:read", "llm:invoke", "workspace:write", "process:run", "docker:build"],
  },
};

export function isProvisionedAgentType(value: unknown): value is ProvisionedAgentType {
  return value === "architect" || value === "developer" || value === "qa" || value === "devops";
}

// Least-privilege tool set that an agent needs for its configured type.
export function requiredPermissionsFor(agentType: ProvisionedAgentType): KnownAgentPermission[] {
  return [...agentTemplates[agentType].permissions];
}

const idPattern = /^[A-Za-z0-9._:-]{1,128}$/;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validatePermissions(value: unknown): { ok: true; permissions: string[] } | { ok: false; message: string } {
  if (!Array.isArray(value) || value.some((item) => typeof item !== "string")) {
    return { ok: false, message: "permissions must be an array of permission names." };
  }
  const unique = [...new Set(value as string[])];
  const unknown = unique.filter((item) => !(knownAgentPermissions as readonly string[]).includes(item));
  if (unknown.length > 0) {
    return { ok: false, message: `Unknown agent permission: ${unknown.join(", ")}.` };
  }
  return { ok: true, permissions: unique };
}

function validateAllowedProjectIds(
  value: unknown,
): { ok: true; allowedProjectIds: string[] | null } | { ok: false; message: string } {
  if (value === null) {
    return { ok: true, allowedProjectIds: null };
  }
  if (!Array.isArray(value) || value.some((item) => typeof item !== "string" || !idPattern.test(item))) {
    return { ok: false, message: "allowedProjectIds must be null or an array of project ids." };
  }
  return { ok: true, allowedProjectIds: [...new Set(value as string[])] };
}

function validateServiceIdentityId(
  value: unknown,
): { ok: true; serviceIdentityId: string | null } | { ok: false; message: string } {
  if (value === null) {
    return { ok: true, serviceIdentityId: null };
  }
  if (typeof value !== "string" || !idPattern.test(value)) {
    return { ok: false, message: "serviceIdentityId must be null or a service identity id." };
  }
  return { ok: true, serviceIdentityId: value };
}

export function parseCreateAgentInput(
  body: unknown,
): { ok: true; input: CreateProvisionedAgentInput } | { ok: false; message: string } {
  if (!isPlainObject(body)) {
    return { ok: false, message: "Send a JSON object." };
  }
  const allowedFields = ["name", "agentType", "description", "permissions", "allowedProjectIds", "serviceIdentityId"];
  const unknown = Object.keys(body).filter((key) => !allowedFields.includes(key));
  if (unknown.length > 0) {
    return { ok: false, message: `Unknown field: ${unknown.join(", ")}.` };
  }
  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (name === "" || name.length > 100) {
    return { ok: false, message: "name must be a string from 1 to 100 characters." };
  }
  if (!isProvisionedAgentType(body.agentType)) {
    return { ok: false, message: "agentType must be architect, developer, qa, or devops." };
  }
  const template = agentTemplates[body.agentType];
  let description = template.description;
  if (body.description !== undefined) {
    if (typeof body.description !== "string" || body.description.length > 500) {
      return { ok: false, message: "description must be a string of at most 500 characters." };
    }
    description = body.description;
  }
  let permissions: string[] = [...template.permissions];
  if (body.permissions !== undefined) {
    const parsed = validatePermissions(body.permissions);
    if (!parsed.ok) {
      return parsed;
    }
    permissions = parsed.permissions;
  }
  let allowedProjectIds: string[] | null = null;
  if (body.allowedProjectIds !== undefined) {
    const parsed = validateAllowedProjectIds(body.allowedProjectIds);
    if (!parsed.ok) {
      return parsed;
    }
    allowedProjectIds = parsed.allowedProjectIds;
  }
  let serviceIdentityId: string | null = null;
  if (body.serviceIdentityId !== undefined) {
    const parsed = validateServiceIdentityId(body.serviceIdentityId);
    if (!parsed.ok) {
      return parsed;
    }
    serviceIdentityId = parsed.serviceIdentityId;
  }
  return {
    ok: true,
    input: {
      name,
      agentType: body.agentType,
      description,
      permissions,
      allowedProjectIds,
      serviceIdentityId,
    },
  };
}

export function parseUpdateAgentInput(
  body: unknown,
): { ok: true; patch: UpdateProvisionedAgentInput } | { ok: false; message: string } {
  if (!isPlainObject(body)) {
    return { ok: false, message: "Send a JSON object." };
  }
  const allowedFields = ["name", "description", "permissions", "allowedProjectIds", "serviceIdentityId", "status"];
  const unknown = Object.keys(body).filter((key) => !allowedFields.includes(key));
  if (unknown.length > 0) {
    return { ok: false, message: `Unknown field: ${unknown.join(", ")}.` };
  }
  if (Object.keys(body).length === 0) {
    return { ok: false, message: "Send at least one field to change." };
  }
  const patch: UpdateProvisionedAgentInput = {};
  if (body.name !== undefined) {
    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (name === "" || name.length > 100) {
      return { ok: false, message: "name must be a string from 1 to 100 characters." };
    }
    patch.name = name;
  }
  if (body.description !== undefined) {
    if (typeof body.description !== "string" || body.description.length > 500) {
      return { ok: false, message: "description must be a string of at most 500 characters." };
    }
    patch.description = body.description;
  }
  if (body.permissions !== undefined) {
    const parsed = validatePermissions(body.permissions);
    if (!parsed.ok) {
      return parsed;
    }
    patch.permissions = parsed.permissions;
  }
  if (body.allowedProjectIds !== undefined) {
    const parsed = validateAllowedProjectIds(body.allowedProjectIds);
    if (!parsed.ok) {
      return parsed;
    }
    patch.allowedProjectIds = parsed.allowedProjectIds;
  }
  if (body.serviceIdentityId !== undefined) {
    const parsed = validateServiceIdentityId(body.serviceIdentityId);
    if (!parsed.ok) {
      return parsed;
    }
    patch.serviceIdentityId = parsed.serviceIdentityId;
  }
  if (body.status !== undefined) {
    if (body.status !== "active" && body.status !== "disabled") {
      return { ok: false, message: "status must be active or disabled." };
    }
    patch.status = body.status;
  }
  return { ok: true, patch };
}

// Every organization gets the four standard agents on first use. They can use
// any project in the organization until an administrator narrows their scope.
export function ensureDefaultAgents(
  projects: ProjectStore,
  organizationId: string,
  workspaceId: string | null,
  createdBy: string,
): ProvisionedAgentRecord[] {
  const existing = projects.listProvisionedAgents(organizationId);
  if (existing.length > 0) {
    return existing;
  }
  const created: ProvisionedAgentRecord[] = [];
  for (const type of ["architect", "developer", "qa", "devops"] as const) {
    const template = agentTemplates[type];
    created.push(
      projects.createProvisionedAgent(
        organizationId,
        workspaceId,
        {
          name: template.name,
          agentType: type,
          description: template.description,
          permissions: [...template.permissions],
          allowedProjectIds: null,
          serviceIdentityId: null,
        },
        createdBy,
      ),
    );
  }
  return created;
}
