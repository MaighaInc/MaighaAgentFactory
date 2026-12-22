import assert from "node:assert/strict";
import test from "node:test";
import { factoryRoles, hasPermission, parseRolesClaim, requiredPermission, type FactoryRole } from "./roles.js";

test("parseRolesClaim reads array and string claims", () => {
  assert.deepEqual(parseRolesClaim(["Operator", "administrator"]), ["operator", "administrator"]);
  assert.deepEqual(parseRolesClaim("viewer approver"), ["viewer", "approver"]);
  assert.deepEqual(parseRolesClaim("viewer,approver"), ["viewer", "approver"]);
});

test("parseRolesClaim accepts role aliases and ignores unknown values", () => {
  assert.deepEqual(parseRolesClaim(["release-manager", "admin", "unknown", "approver"]), [
    "approver",
    "release_manager",
    "administrator",
  ]);
  assert.deepEqual(parseRolesClaim(undefined), []);
  assert.deepEqual(parseRolesClaim(42), []);
  assert.deepEqual(parseRolesClaim(["viewer", "viewer"]), ["viewer"]);
});

test("each role grants the planned permissions", () => {
  const expected: Record<FactoryRole, string[]> = {
    viewer: ["read"],
    operator: ["read", "operate"],
    approver: ["read", "approve"],
    release_manager: ["read", "approve", "release"],
    administrator: ["read", "operate", "approve", "release", "admin"],
  };
  const permissions = ["read", "operate", "approve", "release", "admin"] as const;
  for (const role of factoryRoles) {
    for (const permission of permissions) {
      assert.equal(
        hasPermission([role], permission),
        expected[role].includes(permission),
        `${role} ${permission}`,
      );
    }
  }
});

test("hasPermission rejects an empty role list", () => {
  for (const permission of ["read", "operate", "approve", "release", "admin"] as const) {
    assert.equal(hasPermission([], permission), false);
  }
});

test("requiredPermission maps read, operate, approve, release, and admin routes", () => {
  const cases: Array<[string, string, string]> = [
    ["GET", "/projects", "read"],
    ["GET", "/projects/any/github", "read"],
    ["GET", "/unknown", "read"],
    ["POST", "/projects", "operate"],
    ["PATCH", "/tasks/any", "operate"],
    ["POST", "/projects/any/tasks/any/workflow", "operate"],
    ["POST", "/projects/any/tasks/any/docker/build", "operate"],
    ["POST", "/projects/any/tasks/any/github/branch", "operate"],
    ["POST", "/workflows/any/advance", "operate"],
    ["POST", "/workflows/queue/process", "operate"],
    ["POST", "/llm/complete", "operate"],
    ["POST", "/workflows/any/approve", "approve"],
    ["POST", "/workflows/any/reject", "approve"],
    ["POST", "/projects/any/tasks/any/deploy/staging", "release"],
    ["POST", "/projects/any/tasks/any/deploy/staging/verify", "release"],
    ["POST", "/projects/any/github", "admin"],
    ["POST", "/projects/any/github/create", "admin"],
    ["POST", "/unknown", "admin"],
    ["DELETE", "/projects/any", "admin"],
  ];
  for (const [method, path, permission] of cases) {
    assert.equal(requiredPermission(method, path), permission, `${method} ${path}`);
  }
});
