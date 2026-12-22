import { randomBytes, timingSafeEqual } from "node:crypto";
import type { FactoryRole } from "./roles.js";

export interface AuthUser {
  subject: string;
  email: string;
  name: string;
  roles: FactoryRole[];
}

export interface AuthSession {
  id: string;
  user: AuthUser;
  csrfToken: string;
  createdAt: number;
  expiresAt: number;
}

export const sessionCookieName = "maf_session";
export const stateCookieName = "maf_auth_state";
export const csrfHeaderName = "x-csrf-token";

export function randomToken(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}

export function csrfTokenValid(expected: string, provided: string | string[] | undefined): boolean {
  const value = Array.isArray(provided) ? (provided[0] ?? "") : (provided ?? "");
  if (expected === "" || value === "") {
    return false;
  }
  const expectedBuffer = Buffer.from(expected, "utf8");
  const providedBuffer = Buffer.from(value, "utf8");
  return expectedBuffer.length === providedBuffer.length && timingSafeEqual(expectedBuffer, providedBuffer);
}

export class SessionStore {
  private readonly sessions = new Map<string, AuthSession>();

  constructor(
    private readonly ttlMs: number,
    private readonly now: () => number = Date.now,
  ) {}

  create(user: AuthUser): AuthSession {
    this.prune();
    const createdAt = this.now();
    const session: AuthSession = {
      id: randomToken(32),
      user,
      csrfToken: randomToken(32),
      createdAt,
      expiresAt: createdAt + this.ttlMs,
    };
    this.sessions.set(session.id, session);
    return session;
  }

  get(id: string): AuthSession | null {
    const session = this.sessions.get(id);
    if (!session) {
      return null;
    }
    if (session.expiresAt <= this.now()) {
      this.sessions.delete(id);
      return null;
    }
    return session;
  }

  destroy(id: string): void {
    this.sessions.delete(id);
  }

  prune(): void {
    const now = this.now();
    for (const [id, session] of this.sessions) {
      if (session.expiresAt <= now) {
        this.sessions.delete(id);
      }
    }
  }

  get count(): number {
    return this.sessions.size;
  }
}

export interface CookieOptions {
  maxAgeSeconds: number;
  path?: string;
  httpOnly?: boolean;
  sameSite?: "Lax" | "Strict";
  secure?: boolean;
}

export function serializeCookie(name: string, value: string, options: CookieOptions): string {
  const parts = [
    `${name}=${value}`,
    `Path=${options.path ?? "/"}`,
    `Max-Age=${Math.max(0, Math.floor(options.maxAgeSeconds))}`,
    `SameSite=${options.sameSite ?? "Lax"}`,
  ];
  if (options.httpOnly ?? true) {
    parts.push("HttpOnly");
  }
  if (options.secure) {
    parts.push("Secure");
  }
  return parts.join("; ");
}

export function parseCookies(header: string | undefined): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!header) {
    return cookies;
  }
  for (const part of header.split(";")) {
    const index = part.indexOf("=");
    if (index < 0) {
      continue;
    }
    const name = part.slice(0, index).trim();
    const value = part.slice(index + 1).trim();
    if (name !== "" && !(name in cookies)) {
      cookies[name] = value;
    }
  }
  return cookies;
}
