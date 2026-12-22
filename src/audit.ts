import { randomUUID } from "node:crypto";
import type { IncomingMessage } from "node:http";
import type { FactoryRole } from "./auth/roles.js";

const requestIdPattern = /^[A-Za-z0-9._:-]{1,128}$/;

export function requestIdFor(request: IncomingMessage): string {
  const header = request.headers["x-request-id"];
  const value = Array.isArray(header) ? header[0] : header;
  if (value && requestIdPattern.test(value)) {
    return value;
  }
  return randomUUID();
}

export function sourceIpFor(request: IncomingMessage): string {
  const address = request.socket?.remoteAddress ?? "";
  return address.startsWith("::ffff:") ? address.slice(7) : address;
}

export function actorRoleFor(roles: readonly FactoryRole[]): string {
  return roles.join(",");
}
