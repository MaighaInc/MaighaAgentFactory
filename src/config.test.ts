import assert from "node:assert/strict";
import test from "node:test";
import { loadConfig } from "./config.js";

test("loadConfig uses defaults when environment values are absent", () => {
  const config = loadConfig({});

  assert.equal(config.nodeEnv, "development");
  assert.equal(config.logLevel, "info");
  assert.equal(config.factoryName, "Maigha AI Agent Factory");
  assert.equal(config.apiHost, "127.0.0.1");
  assert.equal(config.apiPort, 3800);
  assert.equal(config.databasePath, "data/factory.sqlite");
  assert.equal(config.workspaceRoot, "data/workspaces");
  assert.equal(config.generatedAppPort, 3802);
  assert.equal(config.workflowTimeoutMs, 300000);
  assert.equal(config.llmProvider, "mock");
  assert.equal(config.llmModel, "mock-model");
  assert.equal(config.llmApiKey, "");
  assert.equal(config.llmTimeoutMs, 30000);
  assert.equal(config.llmMaxTokens, null);
  assert.equal(config.githubToken, "");
  assert.equal(config.githubOwner, "MaighaInc");
  assert.equal(config.githubApiUrl, "https://api.github.com");
  assert.equal(config.githubGitBaseUrl, "https://github.com");
  assert.equal(config.dockerRegistry, "");
  assert.equal(config.dockerRegistryUsername, "");
  assert.equal(config.dockerRegistryPassword, "");
  assert.equal(config.stagingAppPort, 3804);
  assert.equal(config.maxConcurrentWorkflows, 2);
  assert.equal(config.llmInputCostPerMillion, 0.15);
  assert.equal(config.llmOutputCostPerMillion, 0.6);
  assert.equal(config.llmCostBudgetUsd, 10);
});

test("loadConfig reads model cost rates", () => {
  const config = loadConfig({
    LLM_INPUT_COST_PER_MILLION: "1.5",
    LLM_OUTPUT_COST_PER_MILLION: "3",
  });
  assert.equal(config.llmInputCostPerMillion, 1.5);
  assert.equal(config.llmOutputCostPerMillion, 3);
});

test("loadConfig rejects an invalid model cost rate", () => {
  assert.throws(() => loadConfig({ LLM_INPUT_COST_PER_MILLION: "-1" }), /LLM_INPUT_COST_PER_MILLION/);
});

test("loadConfig reads the model cost budget", () => {
  const config = loadConfig({ LLM_COST_BUDGET_USD: "2.5" });
  assert.equal(config.llmCostBudgetUsd, 2.5);
});

test("loadConfig rejects an invalid model cost budget", () => {
  assert.throws(() => loadConfig({ LLM_COST_BUDGET_USD: "0" }), /LLM_COST_BUDGET_USD/);
  assert.throws(() => loadConfig({ LLM_COST_BUDGET_USD: "-1" }), /LLM_COST_BUDGET_USD/);
  assert.throws(() => loadConfig({ LLM_COST_BUDGET_USD: "abc" }), /LLM_COST_BUDGET_USD/);
});

test("loadConfig reads the concurrent workflow limit", () => {
  const config = loadConfig({ MAX_CONCURRENT_WORKFLOWS: "1" });
  assert.equal(config.maxConcurrentWorkflows, 1);
});

test("loadConfig rejects an invalid concurrent workflow limit", () => {
  assert.throws(() => loadConfig({ MAX_CONCURRENT_WORKFLOWS: "0" }), /MAX_CONCURRENT_WORKFLOWS/);
});

test("loadConfig reads Docker registry settings", () => {
  const config = loadConfig({
    DOCKER_REGISTRY: "127.0.0.1:3803",
    DOCKER_REGISTRY_USERNAME: "factory",
    DOCKER_REGISTRY_PASSWORD: "secret",
  });

  assert.equal(config.dockerRegistry, "127.0.0.1:3803");
  assert.equal(config.dockerRegistryUsername, "factory");
  assert.equal(config.dockerRegistryPassword, "secret");
});

test("loadConfig rejects an invalid Docker registry", () => {
  assert.throws(() => loadConfig({ DOCKER_REGISTRY: "bad registry" }), /Invalid DOCKER_REGISTRY/);
});

test("loadConfig reads GitHub settings", () => {
  const config = loadConfig({
    GITHUB_TOKEN: "test-token",
    GITHUB_OWNER: "factory-owner",
    GITHUB_API_URL: "https://github.example.test/",
  });

  assert.equal(config.githubToken, "test-token");
  assert.equal(config.githubOwner, "factory-owner");
  assert.equal(config.githubApiUrl, "https://github.example.test");
});

test("loadConfig rejects an invalid GitHub owner", () => {
  assert.throws(() => loadConfig({ GITHUB_OWNER: "bad owner" }), /Invalid GITHUB_OWNER/);
});

test("loadConfig reads LLM provider settings", () => {
  const config = loadConfig({
    LLM_PROVIDER: "openai-compatible",
    LLM_MODEL: "factory-model",
    LLM_BASE_URL: "https://models.example.test/v1/",
    LLM_API_KEY: "test-key",
    LLM_TIMEOUT_MS: "15000",
  });

  assert.equal(config.llmProvider, "openai-compatible");
  assert.equal(config.llmModel, "factory-model");
  assert.equal(config.llmBaseUrl, "https://models.example.test/v1");
  assert.equal(config.llmApiKey, "test-key");
  assert.equal(config.llmTimeoutMs, 15000);
});

test("loadConfig rejects an unknown LLM provider", () => {
  assert.throws(() => loadConfig({ LLM_PROVIDER: "unknown" }), /Invalid LLM_PROVIDER/);
});

test("loadConfig rejects an invalid LLM timeout", () => {
  assert.throws(() => loadConfig({ LLM_TIMEOUT_MS: "10" }), /Invalid LLM_TIMEOUT_MS/);
});

test("loadConfig reads LLM_MAX_TOKENS and keeps it unset by default", () => {
  assert.equal(loadConfig({}).llmMaxTokens, null);
  assert.equal(loadConfig({ LLM_MAX_TOKENS: "" }).llmMaxTokens, null);
  assert.equal(loadConfig({ LLM_MAX_TOKENS: "32768" }).llmMaxTokens, 32768);
  assert.equal(loadConfig({ LLM_MAX_TOKENS: "1" }).llmMaxTokens, 1);
  assert.equal(loadConfig({ LLM_MAX_TOKENS: "131072" }).llmMaxTokens, 131072);
});

test("loadConfig rejects an invalid LLM_MAX_TOKENS", () => {
  for (const value of ["0", "-5", "1.5", "abc", "131073"]) {
    assert.throws(() => loadConfig({ LLM_MAX_TOKENS: value }), /Invalid LLM_MAX_TOKENS/);
  }
});

test("loadConfig reads provided environment values", () => {
  const config = loadConfig({
    NODE_ENV: "test",
    LOG_LEVEL: "debug",
    FACTORY_NAME: "Factory Test",
  });

  assert.equal(config.nodeEnv, "test");
  assert.equal(config.logLevel, "debug");
  assert.equal(config.factoryName, "Factory Test");
});

test("loadConfig rejects an unknown log level", () => {
  assert.throws(() => loadConfig({ LOG_LEVEL: "verbose" }), /Invalid LOG_LEVEL/);
});

test("loadConfig reads the workflow timeout", () => {
  const config = loadConfig({ WORKFLOW_TIMEOUT_MS: "50" });
  assert.equal(config.workflowTimeoutMs, 50);
});

test("loadConfig rejects an invalid workflow timeout", () => {
  assert.throws(() => loadConfig({ WORKFLOW_TIMEOUT_MS: "0" }), /Invalid WORKFLOW_TIMEOUT_MS/);
});

test("loadConfig rejects an invalid API port", () => {
  assert.throws(() => loadConfig({ API_PORT: "abc" }), /Invalid API_PORT/);
});

test("loadConfig uses default OIDC settings", () => {
  const config = loadConfig({});

  assert.equal(config.oidcIssuer, "");
  assert.equal(config.oidcClientId, "");
  assert.equal(config.oidcClientSecret, "");
  assert.equal(config.oidcRedirectUri, "http://127.0.0.1:3801/api/auth/callback");
  assert.equal(config.oidcScopes, "openid profile email");
  assert.equal(config.oidcRolesClaim, "roles");
  assert.equal(config.oidcSessionTtlMs, 28800000);
  assert.equal(config.dashboardUrl, "http://127.0.0.1:3801");
  assert.equal(config.approvalSeparationOfDuties, true);
});

test("loadConfig reads OIDC settings", () => {
  const config = loadConfig({
    OIDC_ISSUER: "https://id.example.test/",
    OIDC_CLIENT_ID: "maf-client",
    OIDC_CLIENT_SECRET: "secret",
    OIDC_REDIRECT_URI: "https://factory.example.test/api/auth/callback",
    OIDC_SCOPES: "openid  profile   email",
    OIDC_ROLES_CLAIM: "groups",
    OIDC_SESSION_TTL_MS: "600000",
    DASHBOARD_URL: "https://factory.example.test/",
    APPROVAL_SEPARATION_OF_DUTIES: "false",
  });

  assert.equal(config.oidcIssuer, "https://id.example.test");
  assert.equal(config.oidcClientId, "maf-client");
  assert.equal(config.oidcClientSecret, "secret");
  assert.equal(config.oidcRedirectUri, "https://factory.example.test/api/auth/callback");
  assert.equal(config.oidcScopes, "openid profile email");
  assert.equal(config.oidcRolesClaim, "groups");
  assert.equal(config.oidcSessionTtlMs, 600000);
  assert.equal(config.dashboardUrl, "https://factory.example.test");
  assert.equal(config.approvalSeparationOfDuties, false);
});

test("loadConfig rejects invalid OIDC settings", () => {
  assert.throws(() => loadConfig({ OIDC_ISSUER: "ftp://id.example.test" }), /Invalid OIDC_ISSUER/);
  assert.throws(() => loadConfig({ OIDC_ISSUER: "https://id.example.test" }), /OIDC_ISSUER and OIDC_CLIENT_ID/);
  assert.throws(() => loadConfig({ OIDC_CLIENT_ID: "maf-client" }), /OIDC_ISSUER and OIDC_CLIENT_ID/);
  assert.throws(
    () => loadConfig({ OIDC_ISSUER: "https://id.example.test", OIDC_CLIENT_ID: "maf-client", OIDC_SESSION_TTL_MS: "1" }),
    /Invalid OIDC_SESSION_TTL_MS/,
  );
  assert.throws(
    () => loadConfig({ OIDC_ISSUER: "https://id.example.test", OIDC_CLIENT_ID: "maf-client", OIDC_SCOPES: "profile email" }),
    /Invalid OIDC_SCOPES/,
  );
  assert.throws(
    () => loadConfig({ OIDC_ROLES_CLAIM: "bad claim" }),
    /Invalid OIDC_ROLES_CLAIM/,
  );
  assert.throws(
    () => loadConfig({ APPROVAL_SEPARATION_OF_DUTIES: "yes" }),
    /Invalid APPROVAL_SEPARATION_OF_DUTIES/,
  );
});
