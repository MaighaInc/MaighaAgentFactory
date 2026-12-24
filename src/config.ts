export type LogLevel = "debug" | "info" | "warn" | "error";

export type LlmProviderName = "mock" | "openai-compatible";

export interface FactoryConfig {
  nodeEnv: string;
  logLevel: LogLevel;
  factoryName: string;
  apiHost: string;
  apiPort: number;
  databasePath: string;
  workspaceRoot: string;
  generatedAppPort: number;
  workflowTimeoutMs: number;
  llmProvider: LlmProviderName;
  llmModel: string;
  llmBaseUrl: string;
  llmApiKey: string;
  llmTimeoutMs: number;
  llmMaxTokens: number | null;
  githubToken: string;
  githubOwner: string;
  githubApiUrl: string;
  githubGitBaseUrl: string;
  dockerRegistry: string;
  dockerRegistryUsername: string;
  dockerRegistryPassword: string;
  stagingAppPort: number;
  maxConcurrentWorkflows: number;
  approvalSeparationOfDuties: boolean;
  llmInputCostPerMillion: number;
  llmOutputCostPerMillion: number;
  llmCostBudgetUsd: number;
  oidcIssuer: string;
  oidcClientId: string;
  oidcClientSecret: string;
  oidcRedirectUri: string;
  oidcScopes: string;
  oidcRolesClaim: string;
  oidcSessionTtlMs: number;
  dashboardUrl: string;
  iamIssuer: string;
  iamAudience: string;
  iamJwksUrl: string;
  iamAuthzUrl: string;
  iamTimeoutMs: number;
}

const logLevels: readonly LogLevel[] = ["debug", "info", "warn", "error"];

function readLogLevel(value: string | undefined): LogLevel {
  if (value === undefined || value === "") {
    return "info";
  }

  if ((logLevels as readonly string[]).includes(value)) {
    return value as LogLevel;
  }

  throw new Error(`Invalid LOG_LEVEL "${value}". Use debug, info, warn, or error.`);
}

function readConcurrency(value: string | undefined): number {
  if (value === undefined || value === "") {
    return 2;
  }

  const limit = Number(value);
  if (!Number.isInteger(limit) || limit < 1 || limit > 32) {
    throw new Error(`Invalid MAX_CONCURRENT_WORKFLOWS "${value}". Use an integer from 1 to 32.`);
  }

  return limit;
}

function readCostRate(value: string | undefined, fallback: number, name: string): number {
  if (value === undefined || value === "") {
    return fallback;
  }

  const rate = Number(value);
  if (!Number.isFinite(rate) || rate < 0) {
    throw new Error(`Invalid ${name} "${value}". Use a number greater than or equal to 0.`);
  }

  return rate;
}

function readCostBudget(value: string | undefined): number {
  if (value === undefined || value === "") {
    return 10;
  }

  const budget = Number(value);
  if (!Number.isFinite(budget) || budget <= 0) {
    throw new Error(`Invalid LLM_COST_BUDGET_USD "${value}". Use a number greater than 0.`);
  }

  return budget;
}

function readPort(value: string | undefined, fallback: number): number {
  if (value === undefined || value === "") {
    return fallback;
  }

  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`Invalid API_PORT "${value}". Use an integer from 1 to 65535.`);
  }

  return port;
}

function readLlmProvider(value: string | undefined): LlmProviderName {
  if (value === undefined || value === "") {
    return "mock";
  }

  if (value === "mock" || value === "openai-compatible") {
    return value;
  }

  throw new Error(`Invalid LLM_PROVIDER "${value}". Use mock or openai-compatible.`);
}

function readBoolean(value: string | undefined, fallback: boolean, name: string): boolean {
  if (value === undefined || value === "") {
    return fallback;
  }
  if (value === "true" || value === "false") {
    return value === "true";
  }
  throw new Error(`Invalid ${name} "${value}". Use true or false.`);
}

function readWorkflowTimeout(value: string | undefined): number {
  if (value === undefined || value === "") {
    return 300000;
  }

  const timeout = Number(value);
  if (!Number.isInteger(timeout) || timeout < 1 || timeout > 3600000) {
    throw new Error(`Invalid WORKFLOW_TIMEOUT_MS "${value}". Use an integer from 1 to 3600000.`);
  }

  return timeout;
}

function readTimeout(value: string | undefined): number {
  if (value === undefined || value === "") {
    return 30000;
  }

  const timeout = Number(value);
  if (!Number.isInteger(timeout) || timeout < 1000 || timeout > 120000) {
    throw new Error(`Invalid LLM_TIMEOUT_MS "${value}". Use an integer from 1000 to 120000.`);
  }

  return timeout;
}

function readMaxTokens(value: string | undefined): number | null {
  if (value === undefined || value === "") {
    return null;
  }

  const maxTokens = Number(value);
  if (!Number.isInteger(maxTokens) || maxTokens < 1 || maxTokens > 131072) {
    throw new Error(`Invalid LLM_MAX_TOKENS "${value}". Use an integer from 1 to 131072, or leave it empty to use the provider default.`);
  }

  return maxTokens;
}

function readBaseUrl(value: string | undefined): string {
  const baseUrl = value && value !== "" ? value : "https://api.openai.com/v1";

  try {
    const parsed = new URL(baseUrl);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      throw new Error("unsupported protocol");
    }
  } catch {
    throw new Error(`Invalid LLM_BASE_URL "${baseUrl}". Use an http or https URL.`);
  }

  return baseUrl.replace(/\/$/, "");
}

function readGithubApiUrl(value: string | undefined): string {
  const apiUrl = value && value !== "" ? value : "https://api.github.com";

  try {
    const parsed = new URL(apiUrl);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      throw new Error("unsupported protocol");
    }
  } catch {
    throw new Error(`Invalid GITHUB_API_URL "${apiUrl}". Use an http or https URL.`);
  }

  return apiUrl.replace(/\/$/, "");
}

function readDockerRegistry(value: string | undefined): string {
  if (value === undefined || value === "") {
    return "";
  }
  if (!/^[A-Za-z0-9.-]+(?::[0-9]{1,5})?(?:\/[A-Za-z0-9._-]+)*$/.test(value)) {
    throw new Error(`Invalid DOCKER_REGISTRY "${value}". Use a registry host, optional port, and optional path.`);
  }
  return value;
}

function readGithubGitBaseUrl(value: string | undefined): string {
  if (value === undefined || value === "") {
    return "https://github.com";
  }
  return value.replace(/\/$/, "");
}

function readGithubOwner(value: string | undefined): string {
  if (value === undefined || value === "") {
    return "MaighaInc";
  }
  if (!/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/.test(value)) {
    throw new Error(`Invalid GITHUB_OWNER "${value}". Use a GitHub account or organization name.`);
  }
  return value;
}

function readHttpUrl(value: string | undefined, fallback: string, name: string): string {
  const raw = value && value !== "" ? value : fallback;
  if (raw === "") {
    return "";
  }
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      throw new Error("unsupported protocol");
    }
  } catch {
    throw new Error(`Invalid ${name} "${raw}". Use an http or https URL.`);
  }
  return raw.replace(/\/+$/, "");
}

function readOidcSessionTtl(value: string | undefined): number {
  if (value === undefined || value === "") {
    return 28800000;
  }
  const ttl = Number(value);
  if (!Number.isInteger(ttl) || ttl < 60000 || ttl > 604800000) {
    throw new Error(`Invalid OIDC_SESSION_TTL_MS "${value}". Use an integer from 60000 to 604800000.`);
  }
  return ttl;
}

function readOidcScopes(value: string | undefined): string {
  if (value === undefined || value === "") {
    return "openid profile email";
  }
  const scopes = value.trim().split(/\s+/);
  if (!scopes.includes("openid")) {
    throw new Error(`Invalid OIDC_SCOPES "${value}". Include the openid scope.`);
  }
  return scopes.join(" ");
}

function readOidcRolesClaim(value: string | undefined): string {
  if (value === undefined || value === "") {
    return "roles";
  }
  if (!/^[A-Za-z0-9_.:-]+$/.test(value)) {
    throw new Error(`Invalid OIDC_ROLES_CLAIM "${value}". Use a claim name such as roles or groups.`);
  }
  return value;
}

function defaultModel(provider: LlmProviderName): string {
  return provider === "openai-compatible" ? "gpt-4o-mini" : "mock-model";
}

function readIamTimeout(value: string | undefined): number {
  if (value === undefined || value === "") {
    return 5000;
  }
  const timeout = Number(value);
  if (!Number.isInteger(timeout) || timeout < 500 || timeout > 60000) {
    throw new Error(`Invalid IAM_TIMEOUT_MS "${value}". Use an integer from 500 to 60000.`);
  }
  return timeout;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): FactoryConfig {
  const llmProvider = readLlmProvider(env.LLM_PROVIDER);
  const iamIssuer = readHttpUrl(env.IAM_ISSUER, "", "IAM_ISSUER");
  const iamAudience = env.IAM_AUDIENCE && env.IAM_AUDIENCE !== "" ? env.IAM_AUDIENCE : "maigha-agent-factory";
  const oidcIssuer = readHttpUrl(env.OIDC_ISSUER, "", "OIDC_ISSUER");
  const oidcClientId = env.OIDC_CLIENT_ID && env.OIDC_CLIENT_ID !== "" ? env.OIDC_CLIENT_ID : "";
  if ((oidcIssuer === "") !== (oidcClientId === "")) {
    throw new Error("Invalid OIDC configuration. Set OIDC_ISSUER and OIDC_CLIENT_ID together.");
  }

  return {
    nodeEnv: env.NODE_ENV && env.NODE_ENV !== "" ? env.NODE_ENV : "development",
    logLevel: readLogLevel(env.LOG_LEVEL),
    factoryName:
      env.FACTORY_NAME && env.FACTORY_NAME !== ""
        ? env.FACTORY_NAME
        : "Maigha AI Agent Factory",
    apiHost: env.API_HOST && env.API_HOST !== "" ? env.API_HOST : "127.0.0.1",
    apiPort: readPort(env.API_PORT, 3800),
    databasePath:
      env.DATABASE_PATH && env.DATABASE_PATH !== "" ? env.DATABASE_PATH : "data/factory.sqlite",
    workspaceRoot:
      env.WORKSPACE_ROOT && env.WORKSPACE_ROOT !== "" ? env.WORKSPACE_ROOT : "data/workspaces",
    generatedAppPort: readPort(env.GENERATED_APP_PORT, 3802),
    workflowTimeoutMs: readWorkflowTimeout(env.WORKFLOW_TIMEOUT_MS),
    llmProvider,
    llmModel: env.LLM_MODEL && env.LLM_MODEL !== "" ? env.LLM_MODEL : defaultModel(llmProvider),
    llmBaseUrl: readBaseUrl(env.LLM_BASE_URL),
    llmApiKey: env.LLM_API_KEY && env.LLM_API_KEY !== "" ? env.LLM_API_KEY : "",
    llmTimeoutMs: readTimeout(env.LLM_TIMEOUT_MS),
    llmMaxTokens: readMaxTokens(env.LLM_MAX_TOKENS),
    githubToken:
      env.GITHUB_TOKEN && env.GITHUB_TOKEN !== ""
        ? env.GITHUB_TOKEN
        : env.GH_TOKEN && env.GH_TOKEN !== ""
          ? env.GH_TOKEN
          : "",
    githubOwner: readGithubOwner(env.GITHUB_OWNER),
    githubApiUrl: readGithubApiUrl(env.GITHUB_API_URL),
    githubGitBaseUrl: readGithubGitBaseUrl(env.GITHUB_GIT_BASE_URL),
    dockerRegistry: readDockerRegistry(env.DOCKER_REGISTRY),
    dockerRegistryUsername:
      env.DOCKER_REGISTRY_USERNAME && env.DOCKER_REGISTRY_USERNAME !== "" ? env.DOCKER_REGISTRY_USERNAME : "",
    dockerRegistryPassword:
      env.DOCKER_REGISTRY_PASSWORD && env.DOCKER_REGISTRY_PASSWORD !== "" ? env.DOCKER_REGISTRY_PASSWORD : "",
    stagingAppPort: readPort(env.STAGING_APP_PORT, 3804),
    maxConcurrentWorkflows: readConcurrency(env.MAX_CONCURRENT_WORKFLOWS),
    approvalSeparationOfDuties: readBoolean(
      env.APPROVAL_SEPARATION_OF_DUTIES,
      true,
      "APPROVAL_SEPARATION_OF_DUTIES",
    ),
    llmInputCostPerMillion: readCostRate(env.LLM_INPUT_COST_PER_MILLION, 0.15, "LLM_INPUT_COST_PER_MILLION"),
    llmOutputCostPerMillion: readCostRate(env.LLM_OUTPUT_COST_PER_MILLION, 0.6, "LLM_OUTPUT_COST_PER_MILLION"),
    llmCostBudgetUsd: readCostBudget(env.LLM_COST_BUDGET_USD),
    oidcIssuer,
    oidcClientId,
    oidcClientSecret:
      env.OIDC_CLIENT_SECRET && env.OIDC_CLIENT_SECRET !== "" ? env.OIDC_CLIENT_SECRET : "",
    oidcRedirectUri: readHttpUrl(
      env.OIDC_REDIRECT_URI,
      "http://127.0.0.1:3801/api/auth/callback",
      "OIDC_REDIRECT_URI",
    ),
    oidcScopes: readOidcScopes(env.OIDC_SCOPES),
    oidcRolesClaim: readOidcRolesClaim(env.OIDC_ROLES_CLAIM),
    oidcSessionTtlMs: readOidcSessionTtl(env.OIDC_SESSION_TTL_MS),
    dashboardUrl: readHttpUrl(env.DASHBOARD_URL, "http://127.0.0.1:3801", "DASHBOARD_URL"),
    iamIssuer,
    iamAudience,
    iamJwksUrl: readHttpUrl(
      env.IAM_JWKS_URL,
      iamIssuer === "" ? "" : `${iamIssuer}/api/v1/.well-known/jwks.json`,
      "IAM_JWKS_URL",
    ),
    iamAuthzUrl: readHttpUrl(
      env.IAM_AUTHZ_URL,
      iamIssuer === "" ? "" : `${iamIssuer}/api/v1/authz/check`,
      "IAM_AUTHZ_URL",
    ),
    iamTimeoutMs: readIamTimeout(env.IAM_TIMEOUT_MS),
  };
}
