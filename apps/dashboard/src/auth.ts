export type AuthRole = "viewer" | "operator" | "approver" | "release_manager" | "administrator";
export type AuthPermission = "read" | "operate" | "approve" | "release" | "admin";

export interface AuthUser {
  subject: string;
  email: string;
  name: string;
  roles: AuthRole[];
}

export interface DashboardSession {
  configured: boolean;
  authenticated: boolean;
  user: AuthUser | null;
  csrfToken: string | null;
  expiresAt: string | null;
}

export const loginPath = "/api/auth/login";

export const permissionLabels: Record<AuthPermission, string> = {
  read: "Read",
  operate: "Operate",
  approve: "Approve",
  release: "Release",
  admin: "Admin",
};

const allPermissions: readonly AuthPermission[] = ["read", "operate", "approve", "release", "admin"];

const rolePermissions: Record<AuthRole, readonly AuthPermission[]> = {
  viewer: ["read"],
  operator: ["read", "operate"],
  approver: ["read", "approve"],
  release_manager: ["read", "approve", "release"],
  administrator: ["read", "operate", "approve", "release", "admin"],
};

const roleAliases: Record<string, AuthRole> = {
  viewer: "viewer",
  operator: "operator",
  approver: "approver",
  release_manager: "release_manager",
  releasemanager: "release_manager",
  administrator: "administrator",
  admin: "administrator",
};

function normalizeRole(value: string): AuthRole | null {
  return roleAliases[value.trim().toLowerCase().replace(/[\s-]+/g, "_")] ?? null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseAuthSession(value: unknown): DashboardSession {
  if (!isRecord(value) || typeof value.configured !== "boolean" || typeof value.authenticated !== "boolean") {
    throw new Error("Session response was invalid.");
  }
  const rawUser = value.user;
  let user: AuthUser | null = null;
  if (rawUser !== null && rawUser !== undefined) {
    if (
      !isRecord(rawUser) ||
      typeof rawUser.subject !== "string" ||
      rawUser.subject === "" ||
      typeof rawUser.email !== "string" ||
      typeof rawUser.name !== "string" ||
      !Array.isArray(rawUser.roles)
    ) {
      throw new Error("Session response was invalid.");
    }
    const roles: AuthRole[] = [];
    for (const item of rawUser.roles) {
      if (typeof item !== "string") {
        throw new Error("Session response was invalid.");
      }
      const role = normalizeRole(item);
      if (role && !roles.includes(role)) {
        roles.push(role);
      }
    }
    user = {
      subject: rawUser.subject,
      email: rawUser.email,
      name: rawUser.name,
      roles,
    };
  }
  const csrfToken = typeof value.csrfToken === "string" && value.csrfToken !== "" ? value.csrfToken : null;
  const expiresAt = typeof value.expiresAt === "string" && value.expiresAt !== "" ? value.expiresAt : null;
  return {
    configured: value.configured,
    authenticated: value.authenticated,
    user: value.authenticated ? user : null,
    csrfToken: value.authenticated ? csrfToken : null,
    expiresAt: value.authenticated ? expiresAt : null,
  };
}

export function permissionsForRoles(roles: readonly string[]): AuthPermission[] {
  const allowed = new Set<AuthPermission>();
  for (const role of roles) {
    const normalized = normalizeRole(role);
    if (normalized) {
      for (const permission of rolePermissions[normalized]) {
        allowed.add(permission);
      }
    }
  }
  return allPermissions.filter((permission) => allowed.has(permission));
}

export function sessionPermissions(session: DashboardSession): AuthPermission[] {
  if (!session.configured) {
    return [...allPermissions];
  }
  if (!session.authenticated || !session.user) {
    return [];
  }
  return permissionsForRoles(session.user.roles);
}

export function hasDashboardPermission(session: DashboardSession, permission: AuthPermission): boolean {
  return sessionPermissions(session).includes(permission);
}

export function permissionSummary(permissions: readonly AuthPermission[]): string {
  if (permissions.length === 0) {
    return "No actions allowed";
  }
  return permissions.map((permission) => permissionLabels[permission]).join(", ");
}

let csrfToken: string | null = null;

export function setCsrfToken(token: string | null): void {
  csrfToken = token;
}

export function currentCsrfToken(): string | null {
  return csrfToken;
}

export async function apiFetch(input: string | URL, init: RequestInit = {}): Promise<Response> {
  const method = (init.method ?? "GET").toUpperCase();
  const headers = new Headers(init.headers);
  const needsToken = method !== "GET" && method !== "HEAD" && method !== "OPTIONS";
  if (needsToken && csrfToken !== null && !headers.has("x-csrf-token")) {
    headers.set("x-csrf-token", csrfToken);
  }
  return fetch(input, {
    ...init,
    headers,
    credentials: init.credentials ?? "same-origin",
  });
}

async function readErrorMessage(response: Response, fallback: string): Promise<string> {
  try {
    const body = (await response.json()) as { message?: unknown; error?: unknown };
    if (typeof body.message === "string" && body.message !== "") {
      return body.message;
    }
    if (typeof body.error === "string" && body.error !== "") {
      return body.error;
    }
  } catch {
    return fallback;
  }
  return fallback;
}

export async function fetchDashboardSession(signal?: AbortSignal): Promise<DashboardSession> {
  const response = await fetch("/api/auth/session", {
    credentials: "same-origin",
    ...(signal ? { signal } : {}),
  });
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Session request failed with status ${response.status}.`));
  }
  const session = parseAuthSession(await response.json());
  setCsrfToken(session.csrfToken);
  return session;
}

export async function logoutDashboard(): Promise<void> {
  const response = await apiFetch("/api/auth/logout", { method: "POST" });
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Sign out failed with status ${response.status}.`));
  }
  setCsrfToken(null);
}
