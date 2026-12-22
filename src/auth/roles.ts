export type FactoryRole = "viewer" | "operator" | "approver" | "release_manager" | "administrator";

export type Permission = "read" | "operate" | "approve" | "release" | "admin";

export const factoryRoles: readonly FactoryRole[] = [
  "viewer",
  "operator",
  "approver",
  "release_manager",
  "administrator",
];

const rolePermissions: Record<FactoryRole, readonly Permission[]> = {
  viewer: ["read"],
  operator: ["read", "operate"],
  approver: ["read", "approve"],
  release_manager: ["read", "approve", "release"],
  administrator: ["read", "operate", "approve", "release", "admin"],
};

const roleAliases: Record<string, FactoryRole> = {
  viewer: "viewer",
  operator: "operator",
  approver: "approver",
  release_manager: "release_manager",
  releasemanager: "release_manager",
  administrator: "administrator",
  admin: "administrator",
};

function roleForValue(value: string): FactoryRole | null {
  const normalized = value.trim().toLowerCase().replace(/[\s-]+/g, "_");
  return roleAliases[normalized] ?? null;
}

export function parseRolesClaim(value: unknown): FactoryRole[] {
  const rawValues: string[] =
    typeof value === "string"
      ? value.split(/[\s,]+/)
      : Array.isArray(value)
        ? value.filter((item): item is string => typeof item === "string")
        : [];
  const found = new Set<FactoryRole>();
  for (const raw of rawValues) {
    const role = roleForValue(raw);
    if (role) {
      found.add(role);
    }
  }
  return factoryRoles.filter((role) => found.has(role));
}

export function hasPermission(roles: readonly FactoryRole[], permission: Permission): boolean {
  return roles.some((role) => rolePermissions[role].includes(permission));
}

const operatePatterns: readonly RegExp[] = [
  /^\/projects$/,
  /^\/projects\/[^/]+\/tasks$/,
  /^\/tasks\/[^/]+$/,
  /^\/projects\/[^/]+\/requirements$/,
  /^\/projects\/[^/]+\/tasks\/[^/]+\/workflow$/,
  /^\/projects\/[^/]+\/tasks\/[^/]+\/(architect|developer|run|devops|qa|qa\/execute|qa\/report|qa\/defects|qa\/repair)$/,
  /^\/projects\/[^/]+\/tasks\/[^/]+\/docker\/(build|start|compose\/start|health|logs|push)$/,
  /^\/projects\/[^/]+\/tasks\/[^/]+\/github\/(branch|pull-request)$/,
  /^\/workflows\/(execute|queue|queue\/process)$/,
  /^\/workflows\/[^/]+\/(advance|retry|recover|execute)$/,
  /^\/llm\/complete$/,
];

export function requiredPermission(method: string, pathname: string): Permission {
  const upper = method.toUpperCase();
  if (upper === "GET") {
    return "read";
  }
  if (upper === "POST") {
    if (/^\/workflows\/[^/]+\/(approve|reject)$/.test(pathname)) {
      return "approve";
    }
    if (/^\/projects\/[^/]+\/tasks\/[^/]+\/deploy\/staging(\/verify)?$/.test(pathname)) {
      return "release";
    }
    if (/^\/projects\/[^/]+\/github(\/create)?$/.test(pathname)) {
      return "admin";
    }
    if (operatePatterns.some((pattern) => pattern.test(pathname))) {
      return "operate";
    }
  }
  if (upper === "PATCH" && /^\/tasks\/[^/]+$/.test(pathname)) {
    return "operate";
  }
  return "admin";
}
