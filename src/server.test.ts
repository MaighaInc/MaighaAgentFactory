import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { removeWorkspaceImage } from "./projects/docker-build.js";
import { removeStagingContainer, stagingContainerNameFor } from "./projects/docker-staging.js";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);
import {
  composeContainerNameFor,
  composeProjectNameFor,
  removeWorkspaceComposeNetwork,
  stopWorkspaceCompose,
} from "./projects/docker-compose-start.js";
import { containerNameFor, removeWorkspaceContainer } from "./projects/docker-start.js";
import { workspacePathFor } from "./projects/workspace.js";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { createServer as createNetServer, type AddressInfo } from "node:net";
import { createServer as createHttpServer } from "node:http";
import { loadConfig } from "./config.js";
import { createLogger } from "./logger.js";
import { openProjectStore, type ProjectStore } from "./projects/store.js";
import { startFactoryServer } from "./server.js";

async function freePort(): Promise<number> {
  const server = createNetServer();
  await new Promise<void>((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve());
  });
  const address = server.address() as AddressInfo;
  await new Promise<void>((resolve, reject) => {
    server.close((error) => {
      if (error) {
        reject(error);
        return;
      }
      resolve();
    });
  });
  return address.port;
}

async function removeWorkflowContainers(taskId: string): Promise<void> {
  await removeWorkspaceContainer(composeContainerNameFor(taskId));
  await removeWorkspaceContainer(containerNameFor(taskId));
  await removeWorkspaceImage(`${composeProjectNameFor(taskId)}-app`);
  await removeWorkspaceImage(`${composeProjectNameFor(taskId)}-app:latest`);
  await removeWorkspaceImage(`maigha-factory-${taskId.toLowerCase()}:latest`);
  await removeWorkspaceComposeNetwork(taskId);
}

async function withServer(
  run: (baseUrl: string, workspaceRoot: string) => Promise<void>,
  workflowTimeoutMs = "300000",
  extraEnv: NodeJS.ProcessEnv = {},
): Promise<void> {
  const workspaceRoot = mkdtempSync(join(tmpdir(), "maigha-server-workspace-"));
  const config = loadConfig({
    NODE_ENV: "test",
    LOG_LEVEL: "error",
    FACTORY_NAME: "Factory Test",
    API_HOST: "127.0.0.1",
    API_PORT: "3800",
    WORKSPACE_ROOT: workspaceRoot,
    GENERATED_APP_PORT: String(await freePort()),
    WORKFLOW_TIMEOUT_MS: workflowTimeoutMs,
    ...extraEnv,
  });
  const logger = createLogger(config.logLevel);
  const projects: ProjectStore = openProjectStore(":memory:");
  const server = await startFactoryServer(config, logger, projects, 0);

  try {
    const address = server.address() as AddressInfo;
    await run(`http://127.0.0.1:${address.port}`, workspaceRoot);
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => {
        if (error) {
          reject(error);
          return;
        }
        resolve();
      });
    });
    projects.close();
    rmSync(workspaceRoot, { recursive: true, force: true });
  }
}

test("GET /health returns ok status", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/health`);
    const body = (await response.json()) as {
      status: string;
      service: string;
      factoryName: string;
      time: string;
    };

    assert.equal(response.status, 200);
    assert.equal(response.headers.get("content-type"), "application/json; charset=utf-8");
    assert.equal(body.status, "ok");
    assert.equal(body.service, "maigha-agent-factory");
    assert.equal(body.factoryName, "Factory Test");
    assert.equal(Number.isNaN(Date.parse(body.time)), false);
  });
});

test("POST /projects creates a project and GET /projects lists it", async () => {
  await withServer(async (baseUrl) => {
    const createdResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Hello Factory",
        description: "Build a Hello World web application.",
      }),
    });
    const created = (await createdResponse.json()) as {
      id: string;
      name: string;
      description: string;
      status: string;
    };

    assert.equal(createdResponse.status, 201);
    assert.equal(created.name, "Hello Factory");
    assert.equal(created.status, "draft");

    const listResponse = await fetch(`${baseUrl}/projects`);
    const list = (await listResponse.json()) as { projects: Array<{ id: string }> };
    assert.equal(listResponse.status, 200);
    assert.equal(list.projects.length, 1);
    assert.equal(list.projects[0]?.id, created.id);

    const detailResponse = await fetch(`${baseUrl}/projects/${created.id}`);
    const detail = (await detailResponse.json()) as { id: string; description: string };
    assert.equal(detailResponse.status, 200);
    assert.equal(detail.id, created.id);
    assert.equal(detail.description, "Build a Hello World web application.");
  });
});

test("POST /projects rejects a missing name", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ description: "No name" }),
    });
    const body = (await response.json()) as { error: string };

    assert.equal(response.status, 400);
    assert.equal(body.error, "invalid_project");
  });
});

test("GET /projects/:id returns 404 for an unknown project", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/projects/missing-project`);
    const body = (await response.json()) as { error: string };

    assert.equal(response.status, 404);
    assert.equal(body.error, "not_found");
  });
});

test("project tasks can be created, listed, and updated", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Hello Factory" }),
    });
    const project = (await projectResponse.json()) as { id: string };

    const createdResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title: "Write the greeting",
        description: "Show Hello Maigha AI Factory",
      }),
    });
    const created = (await createdResponse.json()) as { id: string; status: string; title: string };

    assert.equal(createdResponse.status, 201);
    assert.equal(created.title, "Write the greeting");
    assert.equal(created.status, "pending");

    const listResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks`);
    const list = (await listResponse.json()) as { tasks: Array<{ id: string; status: string }> };
    assert.equal(listResponse.status, 200);
    assert.equal(list.tasks.length, 1);
    assert.equal(list.tasks[0]?.status, "pending");

    const updateResponse = await fetch(`${baseUrl}/tasks/${created.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status: "done" }),
    });
    const updated = (await updateResponse.json()) as { status: string };
    assert.equal(updateResponse.status, 200);
    assert.equal(updated.status, "done");
  });
});

test("POST /projects/:id/tasks returns 404 for an unknown project", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/projects/missing-project/tasks`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "Write the greeting" }),
    });
    const body = (await response.json()) as { error: string };

    assert.equal(response.status, 404);
    assert.equal(body.error, "not_found");
  });
});

test("POST /projects/:id/tasks rejects a blank title", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Hello Factory" }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const response = await fetch(`${baseUrl}/projects/${project.id}/tasks`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "  " }),
    });
    const body = (await response.json()) as { error: string };

    assert.equal(response.status, 400);
    assert.equal(body.error, "invalid_task");
  });
});

test("GET /settings reports model configuration and execution limits without secrets", async () => {
  await withServer(
    async (baseUrl) => {
      const response = await fetch(`${baseUrl}/settings`);
      const body = (await response.json()) as {
        factoryName: string;
        llm: {
          provider: string;
          model: string;
          apiKeyConfigured: boolean;
          ready: boolean;
          timeoutMs: number;
          maxTokens: number | null;
          costBudgetUsd: number;
        };
        execution: {
          workflowTimeoutMs: number;
          maxConcurrentWorkflows: number;
          runningWorkflows: number;
          availableWorkflows: number;
          maxWorkflowRetries: number;
          maxRepairCycles: number;
        };
        github: { owner: string; tokenConfigured: boolean };
        ports: { api: number; generatedApp: number; staging: number };
        docker: { registryConfigured: boolean; registry: string | null };
      };
      const serialized = JSON.stringify(body);

      assert.equal(response.status, 200);
      assert.equal(body.factoryName, "Factory Test");
      assert.equal(body.llm.provider, "mock");
      assert.equal(body.llm.model, "mock-model");
      assert.equal(body.llm.apiKeyConfigured, true);
      assert.equal(body.llm.ready, true);
      assert.equal(body.llm.timeoutMs, 30000);
      assert.equal(body.llm.maxTokens, null);
      assert.equal(body.llm.costBudgetUsd, 10);
      assert.equal(body.execution.workflowTimeoutMs, 300000);
      assert.equal(body.execution.maxConcurrentWorkflows, 4);
      assert.equal(body.execution.runningWorkflows, 0);
      assert.equal(body.execution.availableWorkflows, 4);
      assert.equal(body.execution.maxWorkflowRetries, 3);
      assert.equal(body.execution.maxRepairCycles, 3);
      assert.equal(body.github.owner, "MaighaInc");
      assert.equal(body.github.tokenConfigured, true);
      assert.equal(body.ports.api, 3800);
      assert.equal(body.ports.staging, 3804);
      assert.equal(body.docker.registryConfigured, true);
      assert.equal(body.docker.registry, "127.0.0.1:3803");
      assert.equal(serialized.includes("settings-secret-key"), false);
      assert.equal(serialized.includes("settings-secret-token"), false);
      assert.equal(serialized.includes("settings-secret-password"), false);
      assert.equal(serialized.includes("settings-secret-user"), false);
    },
    "300000",
    {
      LLM_API_KEY: "settings-secret-key",
      GITHUB_TOKEN: "settings-secret-token",
      MAX_CONCURRENT_WORKFLOWS: "4",
      DOCKER_REGISTRY: "127.0.0.1:3803",
      DOCKER_REGISTRY_USERNAME: "settings-secret-user",
      DOCKER_REGISTRY_PASSWORD: "settings-secret-password",
    },
  );
});

test("GET /llm/status reports the mock provider without an API key", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/llm/status`);
    const body = (await response.json()) as {
      provider: string;
      model: string;
      apiKeyConfigured: boolean;
      ready: boolean;
    };

    assert.equal(response.status, 200);
    assert.equal(body.provider, "mock");
    assert.equal(body.model, "mock-model");
    assert.equal(body.apiKeyConfigured, false);
    assert.equal(body.ready, true);
    assert.equal(JSON.stringify(body).includes("LLM_API_KEY"), false);
  });
});

test("POST /llm/complete returns a mock completion", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/llm/complete`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        messages: [{ role: "user", content: "Design Hello Factory" }],
      }),
    });
    const body = (await response.json()) as { provider: string; model: string; text: string };

    assert.equal(response.status, 200);
    assert.equal(body.provider, "mock");
    assert.equal(body.model, "mock-model");
    assert.equal(body.text, "Mock completion for: Design Hello Factory");
  });
});

test("POST /llm/complete stops when the model cost budget is reached", async () => {
  await withServer(
    async (baseUrl) => {
      const complete = () =>
        fetch(`${baseUrl}/llm/complete`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            messages: [{ role: "user", content: "Design Hello Factory" }],
          }),
        });

      const first = await complete();
      assert.equal(first.status, 200);

      const second = await complete();
      const secondBody = (await second.json()) as { error: string };
      assert.equal(second.status, 429);
      assert.equal(secondBody.error, "llm_budget_exceeded");

      const usageResponse = await fetch(`${baseUrl}/usage`);
      const usage = (await usageResponse.json()) as {
        requestCount: number;
        estimatedCostUsd: number;
        costBudgetUsd: number;
        budgetReached: boolean;
        remainingBudgetUsd: number;
      };
      assert.equal(usageResponse.status, 200);
      assert.equal(usage.requestCount, 1);
      assert.equal(usage.costBudgetUsd, 0.000001);
      assert.equal(usage.estimatedCostUsd >= usage.costBudgetUsd, true);
      assert.equal(usage.budgetReached, true);
      assert.equal(usage.remainingBudgetUsd, 0);

      const settingsResponse = await fetch(`${baseUrl}/settings`);
      const settings = (await settingsResponse.json()) as { llm: { costBudgetUsd: number } };
      assert.equal(settingsResponse.status, 200);
      assert.equal(settings.llm.costBudgetUsd, 0.000001);

      const statusResponse = await fetch(`${baseUrl}/llm/status`);
      const status = (await statusResponse.json()) as { costBudgetUsd: number };
      assert.equal(statusResponse.status, 200);
      assert.equal(status.costBudgetUsd, 0.000001);

      const projectResponse = await fetch(`${baseUrl}/projects`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: "Hello Factory Budget",
          description: "Build a Hello World web application displaying Hello Maigha AI Factory.",
        }),
      });
      const project = (await projectResponse.json()) as { id: string };
      const requirementResponse = await fetch(`${baseUrl}/projects/${project.id}/requirements`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          requirement: "Build a Hello World web application displaying Hello Maigha AI Factory.",
        }),
      });
      const requirementBody = (await requirementResponse.json()) as { error: string };
      assert.equal(requirementResponse.status, 429);
      assert.equal(requirementBody.error, "llm_budget_exceeded");

      const eventsResponse = await fetch(`${baseUrl}/usage/events`);
      const events = (await eventsResponse.json()) as { events: Array<{ agentId: string | null }> };
      assert.equal(events.events.length, 1);
      assert.equal(events.events[0]?.agentId, null);
    },
    "300000",
    { LLM_COST_BUDGET_USD: "0.000001" },
  );
});

test("POST /llm/complete rejects an invalid message role", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/llm/complete`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        messages: [{ role: "tool", content: "Design Hello Factory" }],
      }),
    });
    const body = (await response.json()) as { error: string };

    assert.equal(response.status, 400);
    assert.equal(body.error, "invalid_llm");
  });
});

test("POST architect runs the Architect Agent for a project task", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Hello Factory",
        description: "Build a Hello World web application displaying Hello Maigha AI Factory.",
      }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const taskResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title: "Write the greeting",
        description: "Show Hello Maigha AI Factory",
      }),
    });
    const task = (await taskResponse.json()) as { id: string };

    const response = await fetch(`${baseUrl}/projects/${project.id}/tasks/${task.id}/architect`, {
      method: "POST",
    });
    const body = (await response.json()) as {
      id: string;
      agentId: string;
      status: string;
      taskId: string;
      result: {
        architecture: { summary: string; acceptanceCriteria: string[] };
        outputArtifacts: Array<{ name: string; content: string }>;
      };
    };

    assert.equal(response.status, 200);
    assert.equal(typeof body.id, "string");
    assert.equal(body.agentId, "architect");
    assert.equal(body.status, "succeeded");
    assert.equal(body.taskId, task.id);
    assert.equal(body.result.architecture.acceptanceCriteria.length > 0, true);
    assert.equal(body.result.outputArtifacts[0]?.name, "architecture.md");
    assert.equal(body.result.outputArtifacts[0]?.content.includes("Hello Maigha AI Factory"), true);
    assert.equal(body.result.outputArtifacts.some((artifact) => artifact.name === "requirements.md"), true);
    assert.equal(body.result.outputArtifacts.some((artifact) => artifact.name === "acceptance-criteria.md"), true);

    const listResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${task.id}/architect`);
    const listed = (await listResponse.json()) as { runs: Array<{ id: string }> };
    assert.equal(listResponse.status, 200);
    assert.equal(listed.runs.length, 1);
    assert.equal(listed.runs[0]?.id, body.id);

    const detailResponse = await fetch(`${baseUrl}/agent-runs/${body.id}`);
    const detail = (await detailResponse.json()) as { id: string; result: { outputArtifacts: Array<{ name: string }> } };
    assert.equal(detailResponse.status, 200);
    assert.equal(detail.id, body.id);
    assert.equal(detail.result.outputArtifacts[0]?.name, "architecture.md");
  });
});

test("GET /agent-runs/:id returns 404 for an unknown run", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/agent-runs/missing-run`);
    const body = (await response.json()) as { error: string };
    assert.equal(response.status, 404);
    assert.equal(body.error, "not_found");
  });
});

test("POST architect returns 404 when the task is missing", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Hello Factory" }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const response = await fetch(`${baseUrl}/projects/${project.id}/tasks/missing-task/architect`, {
      method: "POST",
    });
    const body = (await response.json()) as { error: string };

    assert.equal(response.status, 404);
    assert.equal(body.error, "not_found");
  });
});

test("POST /projects/:id/requirements creates a task and stores architecture", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Hello Factory",
        description: "Build a Hello World web application displaying Hello Maigha AI Factory.",
      }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const response = await fetch(`${baseUrl}/projects/${project.id}/requirements`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        requirement: "Build a Hello World web application displaying Hello Maigha AI Factory.",
      }),
    });
    const body = (await response.json()) as {
      task: { id: string; title: string; description: string; status: string };
      run: {
        id: string;
        status: string;
        result: {
          architecture: { acceptanceCriteria: string[] };
          outputArtifacts: Array<{ name: string; content: string }>;
        };
      };
    };

    assert.equal(response.status, 201);
    assert.equal(body.task.description, "Build a Hello World web application displaying Hello Maigha AI Factory.");
    assert.equal(body.task.status, "pending");
    assert.equal(body.run.status, "succeeded");
    assert.equal(body.run.result.architecture.acceptanceCriteria.length > 0, true);
    assert.equal(body.run.result.outputArtifacts[0]?.name, "architecture.md");
    assert.equal(
      body.run.result.outputArtifacts[0]?.content.includes("Hello Maigha AI Factory"),
      true,
    );
    assert.equal(body.run.result.outputArtifacts.some((artifact) => artifact.name === "requirements.md"), true);
    assert.equal(body.run.result.outputArtifacts.some((artifact) => artifact.name === "acceptance-criteria.md"), true);

    const storedResponse = await fetch(`${baseUrl}/agent-runs/${body.run.id}`);
    const stored = (await storedResponse.json()) as { id: string; taskId: string };
    assert.equal(storedResponse.status, 200);
    assert.equal(stored.id, body.run.id);
    assert.equal(stored.taskId, body.task.id);
  });
});

test("POST /projects/:id/requirements rejects a blank requirement", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Hello Factory" }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const response = await fetch(`${baseUrl}/projects/${project.id}/requirements`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ requirement: "   " }),
    });
    const body = (await response.json()) as { error: string };

    assert.equal(response.status, 400);
    assert.equal(body.error, "invalid_requirement");
  });
});

test("POST /projects/:id/requirements returns 404 for an unknown project", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/projects/missing-project/requirements`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        requirement: "Build a Hello World web application displaying Hello Maigha AI Factory.",
      }),
    });
    const body = (await response.json()) as { error: string };

    assert.equal(response.status, 404);
    assert.equal(body.error, "not_found");
  });
});

test("GET workspaces lists isolated workspaces for multiple projects", async () => {
  await withServer(async (baseUrl, workspaceRoot) => {
    const createProject = async (name: string) => {
      const response = await fetch(`${baseUrl}/projects`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name,
          description: "Build a Hello World web application displaying Hello Maigha AI Factory.",
        }),
      });
      return (await response.json()) as { id: string };
    };
    const generate = async (projectId: string) => {
      const requirementResponse = await fetch(`${baseUrl}/projects/${projectId}/requirements`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          requirement: "Build a Hello World web application displaying Hello Maigha AI Factory.",
        }),
      });
      const submitted = (await requirementResponse.json()) as { task: { id: string } };
      const developerResponse = await fetch(
        `${baseUrl}/projects/${projectId}/tasks/${submitted.task.id}/developer`,
        { method: "POST" },
      );
      assert.equal(developerResponse.status, 200);
      return submitted.task.id;
    };

    const first = await createProject("Hello Factory One");
    const second = await createProject("Hello Factory Two");
    const empty = await createProject("Hello Factory Empty");
    const emptyResponse = await fetch(`${baseUrl}/projects/${empty.id}/workspaces`);
    const emptyBody = (await emptyResponse.json()) as { workspaces: unknown[] };
    assert.equal(emptyResponse.status, 200);
    assert.equal(emptyBody.workspaces.length, 0);

    const missingResponse = await fetch(`${baseUrl}/projects/missing-project/workspaces`);
    const missing = (await missingResponse.json()) as { error: string };
    assert.equal(missingResponse.status, 404);
    assert.equal(missing.error, "not_found");

    const firstTask = await generate(first.id);
    const secondTask = await generate(second.id);

    const firstResponse = await fetch(`${baseUrl}/projects/${first.id}/workspaces`);
    const firstBody = (await firstResponse.json()) as {
      workspaces: Array<{
        projectId: string;
        taskId: string;
        workspacePath: string;
        fileCount: number;
        gitInitialized: boolean;
      }>;
    };
    assert.equal(firstResponse.status, 200);
    assert.equal(firstBody.workspaces.length, 1);
    assert.equal(firstBody.workspaces[0]?.projectId, first.id);
    assert.equal(firstBody.workspaces[0]?.taskId, firstTask);
    assert.equal(firstBody.workspaces[0]?.gitInitialized, true);
    assert.equal((firstBody.workspaces[0]?.fileCount ?? 0) > 0, true);
    assert.equal(firstBody.workspaces[0]?.workspacePath.startsWith(workspaceRoot), true);
    assert.equal(firstBody.workspaces[0]?.workspacePath.includes(first.id), true);
    assert.equal(firstBody.workspaces.some((workspace) => workspace.taskId === secondTask), false);

    const secondResponse = await fetch(`${baseUrl}/projects/${second.id}/workspaces`);
    const secondBody = (await secondResponse.json()) as {
      workspaces: Array<{ projectId: string; taskId: string; workspacePath: string }>;
    };
    assert.equal(secondResponse.status, 200);
    assert.equal(secondBody.workspaces.length, 1);
    assert.equal(secondBody.workspaces[0]?.projectId, second.id);
    assert.equal(secondBody.workspaces[0]?.taskId, secondTask);
    assert.equal(secondBody.workspaces[0]?.workspacePath.includes(second.id), true);
    assert.notEqual(firstBody.workspaces[0]?.workspacePath, secondBody.workspaces[0]?.workspacePath);
    assert.equal(
      readFileSync(join(secondBody.workspaces[0]?.workspacePath ?? "", "server.js"), "utf8").includes(
        "Hello Maigha AI Factory",
      ),
      true,
    );

    const allResponse = await fetch(`${baseUrl}/workspaces`);
    const allBody = (await allResponse.json()) as {
      workspaces: Array<{ projectId: string; taskId: string }>;
    };
    assert.equal(allResponse.status, 200);
    assert.equal(
      allBody.workspaces.some((workspace) => workspace.projectId === first.id && workspace.taskId === firstTask),
      true,
    );
    assert.equal(
      allBody.workspaces.some((workspace) => workspace.projectId === second.id && workspace.taskId === secondTask),
      true,
    );
    assert.equal(allBody.workspaces.some((workspace) => workspace.projectId === empty.id), false);
  });
});

test("POST developer generates files from stored architecture", async () => {
  await withServer(async (baseUrl, workspaceRoot) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Hello Factory",
        description: "Build a Hello World web application displaying Hello Maigha AI Factory.",
      }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const requirementResponse = await fetch(`${baseUrl}/projects/${project.id}/requirements`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        requirement: "Build a Hello World web application displaying Hello Maigha AI Factory.",
      }),
    });
    const submitted = (await requirementResponse.json()) as { task: { id: string } };

    const response = await fetch(`${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/developer`, {
      method: "POST",
    });
    const body = (await response.json()) as {
      id: string;
      agentId: string;
      status: string;
      result: { files?: Array<{ name: string; content: string }> };
    };

    assert.equal(response.status, 200);
    assert.equal(body.agentId, "developer");
    assert.equal(body.status, "succeeded");
    assert.equal(body.result.files?.some((file) => file.name === "package.json"), true);
    assert.equal(body.result.files?.some((file) => file.content.includes("Hello Maigha AI Factory")), true);

    const storedResponse = await fetch(`${baseUrl}/agent-runs/${body.id}`);
    const stored = (await storedResponse.json()) as { agentId: string };
    assert.equal(storedResponse.status, 200);
    assert.equal(stored.agentId, "developer");

    const developed = body as typeof body & {
      workspacePath?: string;
      git?: { branch: string; commit: string };
    };
    assert.equal(developed.workspacePath?.startsWith(workspaceRoot), true);
    assert.equal(developed.git?.branch, "feature/generated-application");
    assert.equal(developed.git?.commit.length, 40);
    assert.equal(
      readFileSync(join(developed.workspacePath ?? "", "server.js"), "utf8").includes("Hello Maigha AI Factory"),
      true,
    );

    const workspaceResponse = await fetch(
      `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/workspace`,
    );
    const workspace = (await workspaceResponse.json()) as {
      workspacePath: string;
      files: Array<{ path: string; content: string }>;
    };
    assert.equal(workspaceResponse.status, 200);
    assert.equal(workspace.files.some((file) => file.path === "package.json"), true);
    assert.equal(workspace.files.some((file) => file.content.includes("Hello Maigha AI Factory")), true);
  });
});

test("POST run starts the generated Hello World application", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Hello Factory",
        description: "Build a Hello World web application displaying Hello Maigha AI Factory.",
      }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const requirementResponse = await fetch(`${baseUrl}/projects/${project.id}/requirements`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        requirement: "Build a Hello World web application displaying Hello Maigha AI Factory.",
      }),
    });
    const submitted = (await requirementResponse.json()) as { task: { id: string } };
    const developerResponse = await fetch(
      `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/developer`,
      { method: "POST" },
    );
    assert.equal(developerResponse.status, 200);

    const response = await fetch(`${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/run`, {
      method: "POST",
    });
    const body = (await response.json()) as {
      statusCode: number;
      body: string;
      greetingFound: boolean;
      stopped: boolean;
    };

    assert.equal(response.status, 200);
    assert.equal(body.statusCode, 200);
    assert.equal(body.greetingFound, true);
    assert.equal(body.body.includes("Hello Maigha AI Factory"), true);
    assert.equal(body.stopped, true);
  });
});

test("POST run returns 404 when the workspace is missing", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Hello Factory" }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const taskResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "Write the greeting" }),
    });
    const task = (await taskResponse.json()) as { id: string };
    const response = await fetch(`${baseUrl}/projects/${project.id}/tasks/${task.id}/run`, {
      method: "POST",
    });
    const body = (await response.json()) as { error: string };

    assert.equal(response.status, 404);
    assert.equal(body.error, "not_found");
  });
});

test("POST developer requires a successful Architect Agent run", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Hello Factory" }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const taskResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "Write the greeting" }),
    });
    const task = (await taskResponse.json()) as { id: string };
    const response = await fetch(`${baseUrl}/projects/${project.id}/tasks/${task.id}/developer`, {
      method: "POST",
    });
    const body = (await response.json()) as { error: string };

    assert.equal(response.status, 409);
    assert.equal(body.error, "architecture_required");
  });
});

test("POST qa creates a test plan from generated files", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Hello Factory",
        description: "Build a Hello World web application displaying Hello Maigha AI Factory.",
      }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const requirementResponse = await fetch(`${baseUrl}/projects/${project.id}/requirements`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        requirement: "Build a Hello World web application displaying Hello Maigha AI Factory.",
      }),
    });
    const submitted = (await requirementResponse.json()) as { task: { id: string } };
    const developerResponse = await fetch(
      `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/developer`,
      { method: "POST" },
    );
    assert.equal(developerResponse.status, 200);

    const response = await fetch(`${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/qa`, {
      method: "POST",
    });
    const body = (await response.json()) as {
      id: string;
      agentId: string;
      status: string;
      result: {
        testPlan?: { summary: string; cases: Array<{ expected: string }> };
        outputArtifacts: Array<{ name: string; content: string }>;
      };
    };

    assert.equal(response.status, 200);
    assert.equal(body.agentId, "qa");
    assert.equal(body.status, "succeeded");
    assert.equal(body.result.testPlan?.cases.some((item) => item.expected.includes("Hello Maigha AI Factory")), true);
    assert.equal(body.result.outputArtifacts.some((artifact) => artifact.name === "test-plan.md"), true);
    assert.equal(body.result.outputArtifacts.some((artifact) => artifact.name === "test-plan.json"), true);

    const storedResponse = await fetch(`${baseUrl}/agent-runs/${body.id}`);
    const stored = (await storedResponse.json()) as { agentId: string };
    assert.equal(storedResponse.status, 200);
    assert.equal(stored.agentId, "qa");

    const listedResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/qa`);
    const listed = (await listedResponse.json()) as { runs: Array<{ id: string; agentId: string }> };
    assert.equal(listedResponse.status, 200);
    assert.equal(listed.runs.some((run) => run.id === body.id && run.agentId === "qa"), true);
  });
});

test("POST qa requires a successful Developer Agent run", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Hello Factory" }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const taskResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "Write the greeting" }),
    });
    const task = (await taskResponse.json()) as { id: string };
    const response = await fetch(`${baseUrl}/projects/${project.id}/tasks/${task.id}/qa`, {
      method: "POST",
    });
    const body = (await response.json()) as { error: string };

    assert.equal(response.status, 409);
    assert.equal(body.error, "development_required");
  });
});

test("POST qa returns 404 for a missing task", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Hello Factory" }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const response = await fetch(`${baseUrl}/projects/${project.id}/tasks/missing-task/qa`, {
      method: "POST",
    });
    const body = (await response.json()) as { error: string };

    assert.equal(response.status, 404);
    assert.equal(body.error, "not_found");
  });
});

test("POST qa execute runs the stored test plan and records results", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Hello Factory",
        description: "Build a Hello World web application displaying Hello Maigha AI Factory.",
      }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const requirementResponse = await fetch(`${baseUrl}/projects/${project.id}/requirements`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        requirement: "Build a Hello World web application displaying Hello Maigha AI Factory.",
      }),
    });
    const submitted = (await requirementResponse.json()) as { task: { id: string } };
    const developerResponse = await fetch(
      `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/developer`,
      { method: "POST" },
    );
    assert.equal(developerResponse.status, 200);
    const qaResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/qa`, {
      method: "POST",
    });
    assert.equal(qaResponse.status, 200);

    const response = await fetch(`${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/qa/execute`, {
      method: "POST",
    });
    const body = (await response.json()) as {
      id: string;
      agentId: string;
      status: string;
      result: {
        testResults?: { passed: boolean; cases: Array<{ id: string; passed: boolean; actual: string }> };
        outputArtifacts: Array<{ name: string }>;
      };
    };

    assert.equal(response.status, 200);
    assert.equal(body.agentId, "qa-execute");
    assert.equal(body.status, "succeeded");
    assert.equal(body.result.testResults?.passed, true);
    assert.equal(body.result.testResults?.cases.every((item) => item.passed), true);
    assert.equal(
      body.result.testResults?.cases.some((item) => item.actual.includes("Hello Maigha AI Factory")),
      true,
    );
    assert.equal(body.result.outputArtifacts.some((artifact) => artifact.name === "test-results.json"), true);
    assert.equal(body.result.outputArtifacts.some((artifact) => artifact.name === "test-report.json"), true);

    const storedResponse = await fetch(`${baseUrl}/agent-runs/${body.id}`);
    const stored = (await storedResponse.json()) as { agentId: string };
    assert.equal(storedResponse.status, 200);
    assert.equal(stored.agentId, "qa-execute");

    const listedResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/qa/execute`);
    const listed = (await listedResponse.json()) as { runs: Array<{ id: string }> };
    assert.equal(listedResponse.status, 200);
    assert.equal(listed.runs.some((run) => run.id === body.id), true);
  });
});

test("POST qa execute requires a stored test plan", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Hello Factory" }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const taskResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "Write the greeting" }),
    });
    const task = (await taskResponse.json()) as { id: string };
    const response = await fetch(`${baseUrl}/projects/${project.id}/tasks/${task.id}/qa/execute`, {
      method: "POST",
    });
    const body = (await response.json()) as { error: string };

    assert.equal(response.status, 409);
    assert.equal(body.error, "test_plan_required");
  });
});

test("POST qa report records no defects after a passing execution", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Hello Factory",
        description: "Build a Hello World web application displaying Hello Maigha AI Factory.",
      }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const requirementResponse = await fetch(`${baseUrl}/projects/${project.id}/requirements`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        requirement: "Build a Hello World web application displaying Hello Maigha AI Factory.",
      }),
    });
    const submitted = (await requirementResponse.json()) as { task: { id: string } };
    const developerResponse = await fetch(
      `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/developer`,
      { method: "POST" },
    );
    assert.equal(developerResponse.status, 200);
    const qaResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/qa`, {
      method: "POST",
    });
    assert.equal(qaResponse.status, 200);
    const executeResponse = await fetch(
      `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/qa/execute`,
      { method: "POST" },
    );
    assert.equal(executeResponse.status, 200);

    const response = await fetch(`${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/qa/report`, {
      method: "POST",
    });
    const body = (await response.json()) as {
      id: string;
      agentId: string;
      result: {
        failureReport?: { passed: boolean; defectCount: number; summary: string };
        outputArtifacts: Array<{ name: string }>;
      };
    };

    assert.equal(response.status, 200);
    assert.equal(body.agentId, "qa-report");
    assert.equal(body.result.failureReport?.passed, true);
    assert.equal(body.result.failureReport?.defectCount, 0);
    assert.equal(body.result.failureReport?.summary, "QA execution passed. No defects were found.");
    assert.equal(body.result.outputArtifacts.some((artifact) => artifact.name === "failure-report.md"), true);
    assert.equal(body.result.outputArtifacts.some((artifact) => artifact.name === "defect-report.md"), true);

    const storedResponse = await fetch(`${baseUrl}/agent-runs/${body.id}`);
    const stored = (await storedResponse.json()) as { agentId: string };
    assert.equal(storedResponse.status, 200);
    assert.equal(stored.agentId, "qa-report");

    const listedResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/qa/report`);
    const listed = (await listedResponse.json()) as { runs: Array<{ id: string }> };
    assert.equal(listedResponse.status, 200);
    assert.equal(listed.runs.some((run) => run.id === body.id), true);
  });
});

test("POST qa report requires stored QA execution results", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Hello Factory" }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const taskResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "Write the greeting" }),
    });
    const task = (await taskResponse.json()) as { id: string };
    const response = await fetch(`${baseUrl}/projects/${project.id}/tasks/${task.id}/qa/report`, {
      method: "POST",
    });
    const body = (await response.json()) as { error: string };

    assert.equal(response.status, 409);
    assert.equal(body.error, "test_results_required");
  });
});

test("POST qa defects returns a failure report to the Developer Agent", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Hello Factory",
        description: "Build a Hello World web application displaying Hello Maigha AI Factory.",
      }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const requirementResponse = await fetch(`${baseUrl}/projects/${project.id}/requirements`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        requirement: "Build a Hello World web application displaying Hello Maigha AI Factory.",
      }),
    });
    const submitted = (await requirementResponse.json()) as { task: { id: string } };
    const developerResponse = await fetch(
      `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/developer`,
      { method: "POST" },
    );
    const developed = (await developerResponse.json()) as { workspacePath: string; git: { commit: string } };
    assert.equal(developerResponse.status, 200);
    const qaResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/qa`, {
      method: "POST",
    });
    assert.equal(qaResponse.status, 200);

    const serverPath = join(developed.workspacePath, "server.js");
    writeFileSync(serverPath, readFileSync(serverPath, "utf8").replaceAll("Hello Maigha AI Factory", "Hello elsewhere"));
    execFileSync("git", ["add", "server.js"], { cwd: developed.workspacePath });
    execFileSync("git", ["commit", "-m", "Introduce greeting defect"], { cwd: developed.workspacePath });
    const defectCommit = execFileSync("git", ["rev-parse", "HEAD"], {
      cwd: developed.workspacePath,
      encoding: "utf8",
    }).trim();
    const executeResponse = await fetch(
      `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/qa/execute`,
      { method: "POST" },
    );
    assert.equal(executeResponse.status, 200);
    const reportResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/qa/report`, {
      method: "POST",
    });
    assert.equal(reportResponse.status, 200);

    const response = await fetch(`${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/qa/defects`, {
      method: "POST",
    });
    const body = (await response.json()) as {
      id: string;
      agentId: string;
      status: string;
      workspacePath?: string;
      git?: { commit: string; message: string };
      returnedDefects?: Array<{ caseId: string }>;
      result: { files?: Array<{ content: string }>; inputReferences: string[] };
    };

    assert.equal(response.status, 200);
    assert.equal(body.agentId, "developer");
    assert.equal(body.status, "succeeded");
    assert.equal(body.returnedDefects?.some((defect) => defect.caseId === "QA-2"), true);
    assert.equal(body.result.inputReferences.some((reference) => reference.startsWith("qa-report-run:")), true);
    assert.equal(body.git?.message, `Repair application defects for task ${submitted.task.id}`);
    assert.equal(body.git?.commit === defectCommit, false);
    assert.equal(body.git?.commit?.length, 40);
    assert.equal(readFileSync(join(body.workspacePath ?? "", "server.js"), "utf8").includes("Hello Maigha AI Factory"), true);

    const listedResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/qa/defects`);
    const listed = (await listedResponse.json()) as { runs: Array<{ id: string }> };
    assert.equal(listedResponse.status, 200);
    assert.equal(listed.runs.some((run) => run.id === body.id), true);
  });
});

test("POST qa defects requires a stored failure report", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Hello Factory" }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const taskResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "Write the greeting" }),
    });
    const task = (await taskResponse.json()) as { id: string };
    const response = await fetch(`${baseUrl}/projects/${project.id}/tasks/${task.id}/qa/defects`, {
      method: "POST",
    });
    const body = (await response.json()) as { error: string };

    assert.equal(response.status, 409);
    assert.equal(body.error, "failure_report_required");
  });
});

test("POST qa repair fixes a basic application defect", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Hello Factory",
        description: "Build a Hello World web application displaying Hello Maigha AI Factory.",
      }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const requirementResponse = await fetch(`${baseUrl}/projects/${project.id}/requirements`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        requirement: "Build a Hello World web application displaying Hello Maigha AI Factory.",
      }),
    });
    const submitted = (await requirementResponse.json()) as { task: { id: string } };
    const developerResponse = await fetch(
      `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/developer`,
      { method: "POST" },
    );
    const developed = (await developerResponse.json()) as { workspacePath: string };
    assert.equal(developerResponse.status, 200);
    const qaResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/qa`, {
      method: "POST",
    });
    assert.equal(qaResponse.status, 200);

    const serverPath = join(developed.workspacePath, "server.js");
    writeFileSync(serverPath, readFileSync(serverPath, "utf8").replaceAll("Hello Maigha AI Factory", "Hello elsewhere"));

    const response = await fetch(`${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/qa/repair`, {
      method: "POST",
    });
    const body = (await response.json()) as {
      id: string;
      agentId: string;
      status: string;
      result: {
        repairCycle?: { passed: boolean; cyclesUsed: number; humanInterventionRequired: boolean };
        outputArtifacts: Array<{ name: string }>;
      };
    };

    assert.equal(response.status, 200);
    assert.equal(body.agentId, "qa-repair");
    assert.equal(body.status, "succeeded");
    assert.equal(body.result.repairCycle?.passed, true);
    assert.equal(body.result.repairCycle?.cyclesUsed, 1);
    assert.equal(body.result.repairCycle?.humanInterventionRequired, false);
    assert.equal(body.result.outputArtifacts.some((artifact) => artifact.name === "repair-cycles.md"), true);
    assert.equal(readFileSync(serverPath, "utf8").includes("Hello Maigha AI Factory"), true);

    const listedResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/qa/repair`);
    const listed = (await listedResponse.json()) as { runs: Array<{ id: string }> };
    assert.equal(listedResponse.status, 200);
    assert.equal(listed.runs.some((run) => run.id === body.id), true);
  });
});

test("POST qa repair requires a stored test plan", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Hello Factory" }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const taskResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "Write the greeting" }),
    });
    const task = (await taskResponse.json()) as { id: string };
    const response = await fetch(`${baseUrl}/projects/${project.id}/tasks/${task.id}/qa/repair`, {
      method: "POST",
    });
    const body = (await response.json()) as { error: string };

    assert.equal(response.status, 409);
    assert.equal(body.error, "test_plan_required");
  });
});

test("POST devops generates Docker files from generated application files", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Hello Factory",
        description: "Build a Hello World web application displaying Hello Maigha AI Factory.",
      }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const requirementResponse = await fetch(`${baseUrl}/projects/${project.id}/requirements`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        requirement: "Build a Hello World web application displaying Hello Maigha AI Factory.",
      }),
    });
    const submitted = (await requirementResponse.json()) as { task: { id: string } };
    const developerResponse = await fetch(
      `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/developer`,
      { method: "POST" },
    );
    assert.equal(developerResponse.status, 200);

    const response = await fetch(`${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/devops`, {
      method: "POST",
    });
    const body = (await response.json()) as {
      id: string;
      agentId: string;
      status: string;
      result: { files?: Array<{ name: string; content: string }> };
    };

    assert.equal(response.status, 200);
    assert.equal(body.agentId, "devops");
    assert.equal(body.status, "succeeded");
    assert.equal(body.result.files?.some((file) => file.name === "Dockerfile"), true);
    assert.equal(body.result.files?.some((file) => file.content.includes("FROM node:22-alpine")), true);
    assert.equal(body.result.files?.some((file) => file.name === ".dockerignore"), true);
    assert.equal(body.result.files?.some((file) => file.name === "docker-compose.yml"), true);

    const storedResponse = await fetch(`${baseUrl}/agent-runs/${body.id}`);
    const stored = (await storedResponse.json()) as { agentId: string };
    assert.equal(storedResponse.status, 200);
    assert.equal(stored.agentId, "devops");

    const listedResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/devops`);
    const listed = (await listedResponse.json()) as { runs: Array<{ id: string; agentId: string }> };
    assert.equal(listedResponse.status, 200);
    assert.equal(listed.runs.some((run) => run.id === body.id && run.agentId === "devops"), true);

    const developed = body as typeof body & {
      workspacePath?: string;
      git?: { branch: string; commit: string; message: string };
    };
    assert.equal(developed.workspacePath !== undefined, true);
    assert.equal(readFileSync(join(developed.workspacePath ?? "", "Dockerfile"), "utf8").includes("FROM node:22-alpine"), true);
    assert.equal(readFileSync(join(developed.workspacePath ?? "", ".dockerignore"), "utf8").includes("node_modules"), true);
    assert.equal(readFileSync(join(developed.workspacePath ?? "", "docker-compose.yml"), "utf8").includes("3802:3802"), true);
    assert.equal(developed.git?.branch, "feature/generated-application");
    assert.equal(developed.git?.message.startsWith("Generate Docker files for task "), true);

    const workspaceResponse = await fetch(
      `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/workspace`,
    );
    const workspace = (await workspaceResponse.json()) as {
      files: Array<{ path: string; content: string }>;
    };
    assert.equal(workspaceResponse.status, 200);
    assert.equal(workspace.files.some((file) => file.path === "Dockerfile"), true);
    assert.equal(workspace.files.some((file) => file.path === ".dockerignore"), true);
    assert.equal(workspace.files.some((file) => file.path === "docker-compose.yml"), true);
    assert.equal(workspace.files.some((file) => file.path === "server.js"), true);
  });
});

test("POST devops requires a successful Developer Agent run", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Hello Factory" }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const taskResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "Write the greeting" }),
    });
    const task = (await taskResponse.json()) as { id: string };
    const response = await fetch(`${baseUrl}/projects/${project.id}/tasks/${task.id}/devops`, {
      method: "POST",
    });
    const body = (await response.json()) as { error: string };

    assert.equal(response.status, 409);
    assert.equal(body.error, "development_required");
  });
});

test("POST devops returns 404 for a missing task", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Hello Factory" }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const response = await fetch(`${baseUrl}/projects/${project.id}/tasks/missing-task/devops`, {
      method: "POST",
    });
    const body = (await response.json()) as { error: string };

    assert.equal(response.status, 404);
    assert.equal(body.error, "not_found");
  });
});

test("POST docker build creates an image from the generated workspace", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Hello Factory",
        description: "Build a Hello World web application displaying Hello Maigha AI Factory.",
      }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const requirementResponse = await fetch(`${baseUrl}/projects/${project.id}/requirements`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        requirement: "Build a Hello World web application displaying Hello Maigha AI Factory.",
      }),
    });
    const submitted = (await requirementResponse.json()) as { task: { id: string } };
    const developerResponse = await fetch(
      `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/developer`,
      { method: "POST" },
    );
    assert.equal(developerResponse.status, 200);
    const devopsResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/devops`, {
      method: "POST",
    });
    assert.equal(devopsResponse.status, 200);

    const imageTag = `maigha-factory-${submitted.task.id.toLowerCase()}:latest`;
    try {
      const response = await fetch(`${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/docker/build`, {
        method: "POST",
      });
      const body = (await response.json()) as {
        id: string;
        agentId: string;
        status: string;
        result: {
          dockerBuild?: { imageTag: string; imageId: string; logs: string };
          outputArtifacts: Array<{ name: string; content: string }>;
        };
      };

      assert.equal(response.status, 200);
      assert.equal(body.agentId, "docker-build");
      assert.equal(body.status, "succeeded");
      assert.equal(body.result.dockerBuild?.imageTag, imageTag);
      assert.equal((body.result.dockerBuild?.imageId.length ?? 0) > 0, true);
      assert.equal(body.result.outputArtifacts.some((artifact) => artifact.name === "docker-build-report.json"), true);
      const workspaceResponse = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/workspace`,
      );
      const workspace = (await workspaceResponse.json()) as { files: Array<{ path: string; content: string }> };
      assert.equal(workspaceResponse.status, 200);
      assert.equal(workspace.files.some((file) => file.path === "docker-build-report.json"), true);

      const storedResponse = await fetch(`${baseUrl}/agent-runs/${body.id}`);
      const stored = (await storedResponse.json()) as { agentId: string };
      assert.equal(storedResponse.status, 200);
      assert.equal(stored.agentId, "docker-build");

      const listedResponse = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/docker/build`,
      );
      const listed = (await listedResponse.json()) as { runs: Array<{ id: string }> };
      assert.equal(listedResponse.status, 200);
      assert.equal(listed.runs.some((run) => run.id === body.id), true);
    } finally {
      await removeWorkspaceImage(imageTag);
    }
  });
});

async function waitForGreeting(port: number): Promise<string> {
  const deadline = Date.now() + 8000;
  let lastError = "Staging application did not respond.";
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/`);
      return await response.text();
    } catch (error: unknown) {
      lastError = error instanceof Error ? error.message : lastError;
      await new Promise((resolve) => setTimeout(resolve, 150));
    }
  }
  throw new Error(lastError);
}

test("GET deployment history records registry, staging, and verification events", async () => {
  const registryPort = await freePort();
  const stagingPort = await freePort();
  const registryName = `maigha-factory-registry-${registryPort}`;
  const registry = `127.0.0.1:${registryPort}`;
  await execFileAsync("docker", ["rm", "-f", registryName], { windowsHide: true }).catch(() => undefined);
  await execFileAsync(
    "docker",
    ["run", "-d", "--name", registryName, "-p", `127.0.0.1:${registryPort}:5000`, "registry:2"],
    { windowsHide: true, timeout: 180_000 },
  );

  let imageTag = "";
  let registryImage = "";
  let stagingName = "";
  let verificationName = "";
  try {
    let ready = false;
    for (let attempt = 0; attempt < 40; attempt += 1) {
      try {
        const response = await fetch(`http://${registry}/v2/`);
        if (response.ok) {
          ready = true;
          break;
        }
      } catch {
        // The registry container may still be starting.
      }
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
    assert.equal(ready, true);

    await withServer(async (baseUrl) => {
      const projectResponse = await fetch(`${baseUrl}/projects`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: "Hello Factory",
          description: "Build a Hello World web application displaying Hello Maigha AI Factory.",
        }),
      });
      const project = (await projectResponse.json()) as { id: string };
      const requirementResponse = await fetch(`${baseUrl}/projects/${project.id}/requirements`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          requirement: "Build a Hello World web application displaying Hello Maigha AI Factory.",
        }),
      });
      const submitted = (await requirementResponse.json()) as { task: { id: string } };
      imageTag = `maigha-factory-${submitted.task.id.toLowerCase()}:latest`;
      registryImage = `${registry}/${imageTag}`;
      stagingName = stagingContainerNameFor(submitted.task.id);
      verificationName = `maigha-factory-${submitted.task.id.toLowerCase()}`;

      const emptyResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/deploy/history`);
      const empty = (await emptyResponse.json()) as { events: unknown[] };
      assert.equal(emptyResponse.status, 200);
      assert.equal(empty.events.length, 0);

      const developerResponse = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/developer`,
        { method: "POST" },
      );
      assert.equal(developerResponse.status, 200);
      const devopsResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/devops`, {
        method: "POST",
      });
      assert.equal(devopsResponse.status, 200);
      const buildResponse = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/docker/build`,
        { method: "POST" },
      );
      assert.equal(buildResponse.status, 200);
      const pushResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/docker/push`, {
        method: "POST",
      });
      assert.equal(pushResponse.status, 200);

      const workflowResponse = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/workflow`,
        { method: "POST" },
      );
      const workflow = (await workflowResponse.json()) as { id: string };
      const executeResponse = await fetch(`${baseUrl}/workflows/${workflow.id}/execute`, { method: "POST" });
      assert.equal(executeResponse.status, 200);
      const approveResponse = await fetch(`${baseUrl}/workflows/${workflow.id}/approve`, { method: "POST" });
      assert.equal(approveResponse.status, 200);
      const deployResponse = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/deploy/staging`,
        { method: "POST" },
      );
      assert.equal(deployResponse.status, 200);
      const verifyResponse = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/deploy/staging/verify`,
        { method: "POST" },
      );
      assert.equal(verifyResponse.status, 200);

      const historyResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/deploy/history`);
      const history = (await historyResponse.json()) as {
        events: Array<{ event: string; status: string; detail: string; taskId: string }>;
      };
      assert.equal(historyResponse.status, 200);
      assert.deepEqual(
        history.events.map((event) => event.event),
        ["registry_pushed", "staging_deployed", "deployment_verified"],
      );
      assert.deepEqual(
        history.events.map((event) => event.status),
        ["succeeded", "succeeded", "succeeded"],
      );
      assert.equal(history.events[0]?.detail.includes(registryImage), true);
      assert.equal(history.events[2]?.detail.includes("healthy"), true);
      assert.equal(history.events.every((event) => event.taskId === submitted.task.id), true);

      const projectHistoryResponse = await fetch(`${baseUrl}/projects/${project.id}/deploy/history`);
      const projectHistory = (await projectHistoryResponse.json()) as { events: Array<{ event: string }> };
      assert.equal(projectHistoryResponse.status, 200);
      assert.deepEqual(
        projectHistory.events.map((event) => event.event),
        ["registry_pushed", "staging_deployed", "deployment_verified"],
      );

      await execFileAsync("docker", ["stop", stagingName], { windowsHide: true });
      const stoppedResponse = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/deploy/staging/verify`,
        { method: "POST" },
      );
      assert.equal(stoppedResponse.status, 502);
      const afterFailureResponse = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/deploy/history`,
      );
      const afterFailure = (await afterFailureResponse.json()) as {
        events: Array<{ event: string; status: string }>;
      };
      assert.equal(afterFailure.events.length, 4);
      assert.equal(afterFailure.events[3]?.event, "deployment_verified");
      assert.equal(afterFailure.events[3]?.status, "failed");
    }, "300000", { DOCKER_REGISTRY: registry, STAGING_APP_PORT: String(stagingPort) });
  } finally {
    if (stagingName !== "") {
      await removeStagingContainer(stagingName);
    }
    if (verificationName !== "") {
      await removeWorkspaceContainer(verificationName);
      await removeWorkspaceContainer(verificationName.replace("maigha-factory-", "maigha-compose-"));
      await removeWorkspaceImage(`${verificationName.replace("maigha-factory-", "maigha-compose-")}-app`);
      await removeWorkspaceContainer(verificationName.replace("maigha-factory-", "maigha-compose-"));
      await removeWorkspaceImage(`${verificationName.replace("maigha-factory-", "maigha-compose-")}-app`);
    }
    if (imageTag !== "") {
      await removeWorkspaceImage(imageTag);
    }
    if (registryImage !== "") {
      await removeWorkspaceImage(registryImage);
    }
    await execFileAsync("docker", ["rm", "-f", registryName], { windowsHide: true }).catch(() => undefined);
  }
});

test("POST staging verification confirms the deployed application is healthy", async () => {
  const stagingPort = await freePort();
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Hello Factory",
        description: "Build a Hello World web application displaying Hello Maigha AI Factory.",
      }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const requirementResponse = await fetch(`${baseUrl}/projects/${project.id}/requirements`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        requirement: "Build a Hello World web application displaying Hello Maigha AI Factory.",
      }),
    });
    const submitted = (await requirementResponse.json()) as { task: { id: string } };
    const imageTag = `maigha-factory-${submitted.task.id.toLowerCase()}:latest`;
    const stagingName = stagingContainerNameFor(submitted.task.id);
    const verificationName = `maigha-factory-${submitted.task.id.toLowerCase()}`;

    try {
      const missingVerification = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/deploy/staging/verify`,
      );
      const missingVerificationBody = (await missingVerification.json()) as { error: string };
      assert.equal(missingVerification.status, 404);
      assert.equal(missingVerificationBody.error, "deployment_verification_not_found");

      const beforeDeployment = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/deploy/staging/verify`,
        { method: "POST" },
      );
      const beforeDeploymentBody = (await beforeDeployment.json()) as { error: string };
      assert.equal(beforeDeployment.status, 409);
      assert.equal(beforeDeploymentBody.error, "staging_deployment_required");

      const workflowResponse = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/workflow`,
        { method: "POST" },
      );
      const workflow = (await workflowResponse.json()) as { id: string };
      const executeResponse = await fetch(`${baseUrl}/workflows/${workflow.id}/execute`, { method: "POST" });
      assert.equal(executeResponse.status, 200);
      const approveResponse = await fetch(`${baseUrl}/workflows/${workflow.id}/approve`, { method: "POST" });
      assert.equal(approveResponse.status, 200);
      const deployResponse = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/deploy/staging`,
        { method: "POST" },
      );
      assert.equal(deployResponse.status, 200);

      const verifyResponse = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/deploy/staging/verify`,
        { method: "POST" },
      );
      const verified = (await verifyResponse.json()) as {
        containerName: string;
        hostPort: number;
        running: boolean;
        statusCode: number;
        greetingFound: boolean;
        healthy: boolean;
        body: string;
      };
      assert.equal(verifyResponse.status, 200);
      assert.equal(verified.containerName, stagingName);
      assert.equal(verified.hostPort, stagingPort);
      assert.equal(verified.running, true);
      assert.equal(verified.statusCode, 200);
      assert.equal(verified.greetingFound, true);
      assert.equal(verified.healthy, true);
      assert.equal(verified.body.includes("Hello Maigha AI Factory"), true);

      const readResponse = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/deploy/staging/verify`,
      );
      const read = (await readResponse.json()) as { healthy: boolean; greetingFound: boolean };
      assert.equal(readResponse.status, 200);
      assert.equal(read.healthy, true);
      assert.equal(read.greetingFound, true);

      await execFileAsync("docker", ["stop", stagingName], { windowsHide: true });
      const stoppedResponse = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/deploy/staging/verify`,
        { method: "POST" },
      );
      const stopped = (await stoppedResponse.json()) as { running: boolean; healthy: boolean };
      assert.equal(stoppedResponse.status, 502);
      assert.equal(stopped.running, false);
      assert.equal(stopped.healthy, false);
    } finally {
      await removeStagingContainer(stagingName);
      await removeWorkspaceContainer(verificationName);
      await removeWorkspaceContainer(verificationName.replace("maigha-factory-", "maigha-compose-"));
      await removeWorkspaceImage(`${verificationName.replace("maigha-factory-", "maigha-compose-")}-app`);
      await removeWorkspaceContainer(composeContainerNameFor(submitted.task.id));
      await removeWorkspaceImage(`${composeProjectNameFor(submitted.task.id)}-app`);
      await removeWorkspaceImage(imageTag);
    }
  }, "300000", { STAGING_APP_PORT: String(stagingPort) });
});

test("POST staging deployment starts the approved application on the staging port", async () => {
  const stagingPort = await freePort();
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Hello Factory",
        description: "Build a Hello World web application displaying Hello Maigha AI Factory.",
      }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const requirementResponse = await fetch(`${baseUrl}/projects/${project.id}/requirements`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        requirement: "Build a Hello World web application displaying Hello Maigha AI Factory.",
      }),
    });
    const submitted = (await requirementResponse.json()) as { task: { id: string } };
    const imageTag = `maigha-factory-${submitted.task.id.toLowerCase()}:latest`;
    const stagingName = stagingContainerNameFor(submitted.task.id);
    const verificationName = `maigha-factory-${submitted.task.id.toLowerCase()}`;

    try {
      const missingDeployment = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/deploy/staging`,
      );
      const missingDeploymentBody = (await missingDeployment.json()) as { error: string };
      assert.equal(missingDeployment.status, 404);
      assert.equal(missingDeploymentBody.error, "staging_deployment_not_found");

      const beforeApproval = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/deploy/staging`,
        { method: "POST" },
      );
      const beforeApprovalBody = (await beforeApproval.json()) as { error: string };
      assert.equal(beforeApproval.status, 409);
      assert.equal(beforeApprovalBody.error, "approval_required");

      const workflowResponse = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/workflow`,
        { method: "POST" },
      );
      const workflow = (await workflowResponse.json()) as { id: string };
      assert.equal(workflowResponse.status, 201);

      const executeResponse = await fetch(`${baseUrl}/workflows/${workflow.id}/execute`, { method: "POST" });
      const executed = (await executeResponse.json()) as { status: string; workflow: { state: string; approvalStatus: string } };
      assert.equal(executeResponse.status, 200);
      assert.equal(executed.status, "waiting_for_approval");
      assert.equal(executed.workflow.state, "HUMAN_APPROVAL");
      assert.equal(executed.workflow.approvalStatus, "pending");

      const pendingDeploy = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/deploy/staging`,
        { method: "POST" },
      );
      const pendingBody = (await pendingDeploy.json()) as { error: string };
      assert.equal(pendingDeploy.status, 409);
      assert.equal(pendingBody.error, "approval_required");

      const approveResponse = await fetch(`${baseUrl}/workflows/${workflow.id}/approve`, { method: "POST" });
      assert.equal(approveResponse.status, 200);

      const deployResponse = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/deploy/staging`,
        { method: "POST" },
      );
      const deployed = (await deployResponse.json()) as {
        containerName: string;
        image: string;
        hostPort: number;
        running: boolean;
        workflowId: string;
      };
      assert.equal(deployResponse.status, 200);
      assert.equal(deployed.containerName, stagingName);
      assert.equal(deployed.image, imageTag);
      assert.equal(deployed.hostPort, stagingPort);
      assert.equal(deployed.running, true);
      assert.equal(deployed.workflowId, workflow.id);

      const workspaceResponse = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/workspace`,
      );
      const workspace = (await workspaceResponse.json()) as { files: Array<{ path: string; content: string }> };
      const deploymentReport = workspace.files.find((file) => file.path === "deployment-report.md");
      assert.equal(workspaceResponse.status, 200);
      assert.equal(deploymentReport?.content.startsWith("# Deployment report"), true);
      assert.equal(deploymentReport?.content.includes(stagingName), true);

      const greeting = await waitForGreeting(stagingPort);
      assert.equal(greeting.includes("Hello Maigha AI Factory"), true);

      const readResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/deploy/staging`);
      const read = (await readResponse.json()) as { containerName: string; running: boolean };
      assert.equal(readResponse.status, 200);
      assert.equal(read.containerName, stagingName);
      assert.equal(read.running, true);
    } finally {
      await removeStagingContainer(stagingName);
      await removeWorkspaceContainer(verificationName);
      await removeWorkspaceContainer(verificationName.replace("maigha-factory-", "maigha-compose-"));
      await removeWorkspaceImage(`${verificationName.replace("maigha-factory-", "maigha-compose-")}-app`);
      await removeWorkspaceContainer(composeContainerNameFor(submitted.task.id));
      await removeWorkspaceImage(`${composeProjectNameFor(submitted.task.id)}-app`);
      await removeWorkspaceImage(imageTag);
    }
  }, "300000", { STAGING_APP_PORT: String(stagingPort) });
});

test("POST staging deployment stays blocked after a rejection", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Hello Factory",
        description: "Build a Hello World web application displaying Hello Maigha AI Factory.",
      }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const requirementResponse = await fetch(`${baseUrl}/projects/${project.id}/requirements`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        requirement: "Build a Hello World web application displaying Hello Maigha AI Factory.",
      }),
    });
    const submitted = (await requirementResponse.json()) as { task: { id: string } };
    const imageTag = `maigha-factory-${submitted.task.id.toLowerCase()}:latest`;
    const verificationName = `maigha-factory-${submitted.task.id.toLowerCase()}`;

    try {
      const workflowResponse = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/workflow`,
        { method: "POST" },
      );
      const workflow = (await workflowResponse.json()) as { id: string };
      const executeResponse = await fetch(`${baseUrl}/workflows/${workflow.id}/execute`, { method: "POST" });
      assert.equal(executeResponse.status, 200);
      const rejectResponse = await fetch(`${baseUrl}/workflows/${workflow.id}/reject`, { method: "POST" });
      assert.equal(rejectResponse.status, 200);

      const deployResponse = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/deploy/staging`,
        { method: "POST" },
      );
      const body = (await deployResponse.json()) as { error: string };
      assert.equal(deployResponse.status, 409);
      assert.equal(body.error, "approval_required");
    } finally {
      await removeWorkspaceContainer(verificationName);
      await removeWorkspaceContainer(verificationName.replace("maigha-factory-", "maigha-compose-"));
      await removeWorkspaceImage(`${verificationName.replace("maigha-factory-", "maigha-compose-")}-app`);
      await removeWorkspaceContainer(composeContainerNameFor(submitted.task.id));
      await removeWorkspaceImage(`${composeProjectNameFor(submitted.task.id)}-app`);
      await removeWorkspaceImage(imageTag);
    }
  });
});

test("POST docker push sends a built image to the configured registry", async () => {
  const registryPort = await freePort();
  const registryName = `maigha-factory-registry-${registryPort}`;
  const registry = `127.0.0.1:${registryPort}`;
  await execFileAsync("docker", ["rm", "-f", registryName], { windowsHide: true }).catch(() => undefined);
  await execFileAsync(
    "docker",
    ["run", "-d", "--name", registryName, "-p", `127.0.0.1:${registryPort}:5000`, "registry:2"],
    { windowsHide: true, timeout: 180_000 },
  );

  let imageTag = "";
  let registryImage = "";
  try {
    let ready = false;
    for (let attempt = 0; attempt < 40; attempt += 1) {
      try {
        const response = await fetch(`http://${registry}/v2/`);
        if (response.ok) {
          ready = true;
          break;
        }
      } catch {
        // The registry container may still be starting.
      }
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
    assert.equal(ready, true);

    await withServer(async (baseUrl) => {
      const projectResponse = await fetch(`${baseUrl}/projects`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: "Hello Factory",
          description: "Build a Hello World web application displaying Hello Maigha AI Factory.",
        }),
      });
      const project = (await projectResponse.json()) as { id: string };
      const requirementResponse = await fetch(`${baseUrl}/projects/${project.id}/requirements`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          requirement: "Build a Hello World web application displaying Hello Maigha AI Factory.",
        }),
      });
      const submitted = (await requirementResponse.json()) as { task: { id: string } };

      const missingImage = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/docker/push`,
        { method: "POST" },
      );
      const missingImageBody = (await missingImage.json()) as { error: string };
      assert.equal(missingImage.status, 409);
      assert.equal(missingImageBody.error, "image_required");

      const missingPush = await fetch(`${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/docker/push`);
      const missingPushBody = (await missingPush.json()) as { error: string };
      assert.equal(missingPush.status, 404);
      assert.equal(missingPushBody.error, "registry_push_not_found");

      const developerResponse = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/developer`,
        { method: "POST" },
      );
      assert.equal(developerResponse.status, 200);
      const devopsResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/devops`, {
        method: "POST",
      });
      assert.equal(devopsResponse.status, 200);

      imageTag = `maigha-factory-${submitted.task.id.toLowerCase()}:latest`;
      registryImage = `${registry}/${imageTag}`;
      const buildResponse = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/docker/build`,
        { method: "POST" },
      );
      assert.equal(buildResponse.status, 200);

      const pushResponse = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/docker/push`,
        { method: "POST" },
      );
      const pushed = (await pushResponse.json()) as {
        registry: string;
        sourceImage: string;
        registryImage: string;
        imageId: string;
        digest: string;
      };
      assert.equal(pushResponse.status, 200);
      assert.equal(pushed.registry, registry);
      assert.equal(pushed.sourceImage, imageTag);
      assert.equal(pushed.registryImage, registryImage);
      assert.equal(pushed.imageId.length > 0, true);
      assert.equal(pushed.digest.includes("sha256:"), true);

      const tagsResponse = await fetch(`http://${registry}/v2/maigha-factory-${submitted.task.id.toLowerCase()}/tags/list`);
      const tags = (await tagsResponse.json()) as { name: string; tags: string[] };
      assert.equal(tagsResponse.status, 200);
      assert.equal(tags.tags.includes("latest"), true);

      const readResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/docker/push`);
      const read = (await readResponse.json()) as { registryImage: string; digest: string };
      assert.equal(readResponse.status, 200);
      assert.equal(read.registryImage, registryImage);
      assert.equal(read.digest, pushed.digest);
    }, "300000", { DOCKER_REGISTRY: registry });
  } finally {
    if (imageTag !== "") {
      await removeWorkspaceImage(imageTag);
    }
    if (registryImage !== "") {
      await removeWorkspaceImage(registryImage);
    }
    await execFileAsync("docker", ["rm", "-f", registryName], { windowsHide: true }).catch(() => undefined);
  }
});

test("POST docker push requires a configured registry after an image exists", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Hello Factory",
        description: "Build a Hello World web application displaying Hello Maigha AI Factory.",
      }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const requirementResponse = await fetch(`${baseUrl}/projects/${project.id}/requirements`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        requirement: "Build a Hello World web application displaying Hello Maigha AI Factory.",
      }),
    });
    const submitted = (await requirementResponse.json()) as { task: { id: string } };
    const developerResponse = await fetch(
      `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/developer`,
      { method: "POST" },
    );
    assert.equal(developerResponse.status, 200);
    const devopsResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/devops`, {
      method: "POST",
    });
    assert.equal(devopsResponse.status, 200);
    const imageTag = `maigha-factory-${submitted.task.id.toLowerCase()}:latest`;
    try {
      const buildResponse = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/docker/build`,
        { method: "POST" },
      );
      assert.equal(buildResponse.status, 200);
      const pushResponse = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/docker/push`,
        { method: "POST" },
      );
      const body = (await pushResponse.json()) as { error: string };
      assert.equal(pushResponse.status, 503);
      assert.equal(body.error, "registry_unavailable");
    } finally {
      await removeWorkspaceImage(imageTag);
    }
  });
});

test("POST docker build requires a generated Dockerfile", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Hello Factory",
        description: "Build a Hello World web application displaying Hello Maigha AI Factory.",
      }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const requirementResponse = await fetch(`${baseUrl}/projects/${project.id}/requirements`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        requirement: "Build a Hello World web application displaying Hello Maigha AI Factory.",
      }),
    });
    const submitted = (await requirementResponse.json()) as { task: { id: string } };
    const developerResponse = await fetch(
      `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/developer`,
      { method: "POST" },
    );
    assert.equal(developerResponse.status, 200);

    const response = await fetch(`${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/docker/build`, {
      method: "POST",
    });
    const body = (await response.json()) as { error: string };

    assert.equal(response.status, 409);
    assert.equal(body.error, "dockerfile_required");
  });
});

test("POST docker compose start runs the generated application with Docker Compose", async () => {
  await withServer(async (baseUrl, workspaceRoot) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Hello Factory",
        description: "Build a Hello World web application displaying Hello Maigha AI Factory.",
      }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const requirementResponse = await fetch(`${baseUrl}/projects/${project.id}/requirements`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        requirement: "Build a Hello World web application displaying Hello Maigha AI Factory.",
      }),
    });
    const submitted = (await requirementResponse.json()) as { task: { id: string } };
    const developerResponse = await fetch(
      `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/developer`,
      { method: "POST" },
    );
    assert.equal(developerResponse.status, 200);
    const devopsResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/devops`, {
      method: "POST",
    });
    assert.equal(devopsResponse.status, 200);

    const containerName = composeContainerNameFor(submitted.task.id);
    const workspacePath = workspacePathFor(workspaceRoot, project.id, submitted.task.id);
    try {
      const response = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/docker/compose/start`,
        { method: "POST" },
      );
      const body = (await response.json()) as {
        id: string;
        agentId: string;
        status: string;
        result: {
          dockerComposeStart?: {
            containerName: string;
            containerId: string;
            hostPort: number;
            running: boolean;
            greetingFound: boolean;
            body: string;
          };
        };
      };

      assert.equal(response.status, 200);
      assert.equal(body.agentId, "docker-compose-start");
      assert.equal(body.status, "succeeded");
      assert.equal(body.result.dockerComposeStart?.containerName, containerName);
      assert.equal(body.result.dockerComposeStart?.running, true);
      assert.equal(body.result.dockerComposeStart?.greetingFound, true);
      assert.equal(body.result.dockerComposeStart?.body.includes("Hello Maigha AI Factory"), true);
      assert.equal((body.result.dockerComposeStart?.containerId.length ?? 0) > 0, true);

      const published = await fetch(`http://127.0.0.1:${body.result.dockerComposeStart?.hostPort}/`);
      assert.equal(published.status, 200);
      assert.equal((await published.text()).includes("Hello Maigha AI Factory"), true);

      const listedResponse = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/docker/compose/start`,
      );
      const listed = (await listedResponse.json()) as { runs: Array<{ id: string }> };
      assert.equal(listedResponse.status, 200);
      assert.equal(listed.runs.some((run) => run.id === body.id), true);
    } finally {
      await stopWorkspaceCompose(submitted.task.id, workspacePath);
      await removeWorkspaceImage(`${composeProjectNameFor(submitted.task.id)}-app`);
    }
  });
});

test("POST docker compose start requires a generated Compose file", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Hello Factory",
        description: "Build a Hello World web application displaying Hello Maigha AI Factory.",
      }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const requirementResponse = await fetch(`${baseUrl}/projects/${project.id}/requirements`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        requirement: "Build a Hello World web application displaying Hello Maigha AI Factory.",
      }),
    });
    const submitted = (await requirementResponse.json()) as { task: { id: string } };
    const developerResponse = await fetch(
      `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/developer`,
      { method: "POST" },
    );
    assert.equal(developerResponse.status, 200);

    const response = await fetch(
      `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/docker/compose/start`,
      { method: "POST" },
    );
    const body = (await response.json()) as { error: string };
    assert.equal(response.status, 409);
    assert.equal(body.error, "compose_required");
  });
});

test("POST docker start runs the generated application container", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Hello Factory",
        description: "Build a Hello World web application displaying Hello Maigha AI Factory.",
      }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const requirementResponse = await fetch(`${baseUrl}/projects/${project.id}/requirements`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        requirement: "Build a Hello World web application displaying Hello Maigha AI Factory.",
      }),
    });
    const submitted = (await requirementResponse.json()) as { task: { id: string } };
    const developerResponse = await fetch(
      `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/developer`,
      { method: "POST" },
    );
    assert.equal(developerResponse.status, 200);
    const devopsResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/devops`, {
      method: "POST",
    });
    assert.equal(devopsResponse.status, 200);
    const buildResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/docker/build`, {
      method: "POST",
    });
    assert.equal(buildResponse.status, 200);

    const imageTag = `maigha-factory-${submitted.task.id.toLowerCase()}:latest`;
    const containerName = containerNameFor(submitted.task.id);
    try {
      const response = await fetch(`${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/docker/start`, {
        method: "POST",
      });
      const body = (await response.json()) as {
        id: string;
        agentId: string;
        status: string;
        result: {
          dockerStart?: {
            containerName: string;
            containerId: string;
            imageTag: string;
            running: boolean;
          };
        };
      };

      assert.equal(response.status, 200);
      assert.equal(body.agentId, "docker-start");
      assert.equal(body.status, "succeeded");
      assert.equal(body.result.dockerStart?.containerName, containerName);
      assert.equal(body.result.dockerStart?.imageTag, imageTag);
      assert.equal(body.result.dockerStart?.running, true);
      assert.equal((body.result.dockerStart?.containerId.length ?? 0) > 0, true);

      const storedResponse = await fetch(`${baseUrl}/agent-runs/${body.id}`);
      const stored = (await storedResponse.json()) as { agentId: string };
      assert.equal(storedResponse.status, 200);
      assert.equal(stored.agentId, "docker-start");

      const listedResponse = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/docker/start`,
      );
      const listed = (await listedResponse.json()) as { runs: Array<{ id: string }> };
      assert.equal(listedResponse.status, 200);
      assert.equal(listed.runs.some((run) => run.id === body.id), true);
    } finally {
      await removeWorkspaceContainer(containerName);
      await removeWorkspaceImage(imageTag);
    }
  });
});

test("POST docker health verifies the generated application container", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Hello Factory",
        description: "Build a Hello World web application displaying Hello Maigha AI Factory.",
      }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const requirementResponse = await fetch(`${baseUrl}/projects/${project.id}/requirements`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        requirement: "Build a Hello World web application displaying Hello Maigha AI Factory.",
      }),
    });
    const submitted = (await requirementResponse.json()) as { task: { id: string } };
    const developerResponse = await fetch(
      `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/developer`,
      { method: "POST" },
    );
    assert.equal(developerResponse.status, 200);
    const devopsResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/devops`, {
      method: "POST",
    });
    assert.equal(devopsResponse.status, 200);
    const buildResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/docker/build`, {
      method: "POST",
    });
    assert.equal(buildResponse.status, 200);

    const imageTag = `maigha-factory-${submitted.task.id.toLowerCase()}:latest`;
    const containerName = containerNameFor(submitted.task.id);
    try {
      const startResponse = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/docker/start`,
        { method: "POST" },
      );
      assert.equal(startResponse.status, 200);

      const response = await fetch(`${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/docker/health`, {
        method: "POST",
      });
      const body = (await response.json()) as {
        id: string;
        agentId: string;
        status: string;
        result: {
          dockerHealth?: {
            containerName: string;
            statusCode: number;
            greetingFound: boolean;
            healthy: boolean;
            body: string;
          };
        };
      };

      assert.equal(response.status, 200);
      assert.equal(body.agentId, "docker-health");
      assert.equal(body.status, "succeeded");
      assert.equal(body.result.dockerHealth?.containerName, containerName);
      assert.equal(body.result.dockerHealth?.statusCode, 200);
      assert.equal(body.result.dockerHealth?.greetingFound, true);
      assert.equal(body.result.dockerHealth?.healthy, true);
      assert.equal(body.result.dockerHealth?.body.includes("Hello Maigha AI Factory"), true);

      const storedResponse = await fetch(`${baseUrl}/agent-runs/${body.id}`);
      const stored = (await storedResponse.json()) as { agentId: string };
      assert.equal(storedResponse.status, 200);
      assert.equal(stored.agentId, "docker-health");

      const listedResponse = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/docker/health`,
      );
      const listed = (await listedResponse.json()) as { runs: Array<{ id: string }> };
      assert.equal(listedResponse.status, 200);
      assert.equal(listed.runs.some((run) => run.id === body.id), true);
    } finally {
      await removeWorkspaceContainer(containerName);
      await removeWorkspaceImage(imageTag);
    }
  });
});

test("POST docker logs captures the generated application container logs", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Hello Factory",
        description: "Build a Hello World web application displaying Hello Maigha AI Factory.",
      }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const requirementResponse = await fetch(`${baseUrl}/projects/${project.id}/requirements`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        requirement: "Build a Hello World web application displaying Hello Maigha AI Factory.",
      }),
    });
    const submitted = (await requirementResponse.json()) as { task: { id: string } };
    const developerResponse = await fetch(
      `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/developer`,
      { method: "POST" },
    );
    assert.equal(developerResponse.status, 200);
    const devopsResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/devops`, {
      method: "POST",
    });
    assert.equal(devopsResponse.status, 200);
    const buildResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/docker/build`, {
      method: "POST",
    });
    assert.equal(buildResponse.status, 200);

    const imageTag = `maigha-factory-${submitted.task.id.toLowerCase()}:latest`;
    const containerName = containerNameFor(submitted.task.id);
    try {
      const startResponse = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/docker/start`,
        { method: "POST" },
      );
      assert.equal(startResponse.status, 200);

      const response = await fetch(`${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/docker/logs`, {
        method: "POST",
      });
      const body = (await response.json()) as {
        id: string;
        agentId: string;
        status: string;
        result: {
          dockerLogs?: {
            containerName: string;
            imageTag: string;
            logs: string;
            startupFound: boolean;
          };
        };
      };

      assert.equal(response.status, 200);
      assert.equal(body.agentId, "docker-logs");
      assert.equal(body.status, "succeeded");
      assert.equal(body.result.dockerLogs?.containerName, containerName);
      assert.equal(body.result.dockerLogs?.imageTag, imageTag);
      assert.equal(body.result.dockerLogs?.startupFound, true);
      assert.equal(body.result.dockerLogs?.logs.includes("Hello Maigha AI Factory listening"), true);

      const storedResponse = await fetch(`${baseUrl}/agent-runs/${body.id}`);
      const stored = (await storedResponse.json()) as { agentId: string };
      assert.equal(storedResponse.status, 200);
      assert.equal(stored.agentId, "docker-logs");

      const listedResponse = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/docker/logs`,
      );
      const listed = (await listedResponse.json()) as { runs: Array<{ id: string }> };
      assert.equal(listedResponse.status, 200);
      assert.equal(listed.runs.some((run) => run.id === body.id), true);
    } finally {
      await removeWorkspaceContainer(containerName);
      await removeWorkspaceImage(imageTag);
    }
  });
});

test("POST docker logs requires a started container", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Hello Factory" }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const taskResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "Write the greeting" }),
    });
    const task = (await taskResponse.json()) as { id: string };
    const response = await fetch(`${baseUrl}/projects/${project.id}/tasks/${task.id}/docker/logs`, {
      method: "POST",
    });
    const body = (await response.json()) as { error: string };

    assert.equal(response.status, 409);
    assert.equal(body.error, "container_required");
  });
});

test("POST docker health requires a running container", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Hello Factory" }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const taskResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "Write the greeting" }),
    });
    const task = (await taskResponse.json()) as { id: string };
    const response = await fetch(`${baseUrl}/projects/${project.id}/tasks/${task.id}/docker/health`, {
      method: "POST",
    });
    const body = (await response.json()) as { error: string };

    assert.equal(response.status, 409);
    assert.equal(body.error, "container_required");
  });
});

test("POST docker start requires a successful image build", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Hello Factory" }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const taskResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "Write the greeting" }),
    });
    const task = (await taskResponse.json()) as { id: string };
    const response = await fetch(`${baseUrl}/projects/${project.id}/tasks/${task.id}/docker/start`, {
      method: "POST",
    });
    const body = (await response.json()) as { error: string };

    assert.equal(response.status, 409);
    assert.equal(body.error, "image_required");
  });
});

async function createWorkflowAtApproval(baseUrl: string): Promise<string> {
  const projectResponse = await fetch(`${baseUrl}/projects`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name: "Hello Factory" }),
  });
  const project = (await projectResponse.json()) as { id: string };
  const taskResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ title: "Write the greeting" }),
  });
  const task = (await taskResponse.json()) as { id: string };
  const createdResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${task.id}/workflow`, {
    method: "POST",
  });
  const created = (await createdResponse.json()) as { id: string };
  for (let step = 0; step < 6; step += 1) {
    const advanceResponse = await fetch(`${baseUrl}/workflows/${created.id}/advance`, { method: "POST" });
    assert.equal(advanceResponse.status, 200);
  }
  return created.id;
}

test("agent performance metrics summarize runs across projects", async () => {
  await withServer(async (baseUrl) => {
    const emptyResponse = await fetch(`${baseUrl}/agents/performance`);
    const empty = (await emptyResponse.json()) as {
      agents: Array<{ agentId: string; runCount: number; successRate: number; lastRunAt: string | null }>;
    };
    assert.equal(emptyResponse.status, 200);
    assert.equal(empty.agents.length, 4);
    assert.equal(empty.agents.every((agent) => agent.runCount === 0 && agent.successRate === 0 && agent.lastRunAt === null), true);

    const createExecutedProject = async (name: string) => {
      const projectResponse = await fetch(`${baseUrl}/projects`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name,
          description: "Build a Hello World web application displaying Hello Maigha AI Factory.",
        }),
      });
      const project = (await projectResponse.json()) as { id: string };
      const requirementResponse = await fetch(`${baseUrl}/projects/${project.id}/requirements`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          requirement: "Build a Hello World web application displaying Hello Maigha AI Factory.",
        }),
      });
      const submitted = (await requirementResponse.json()) as { task: { id: string } };
      const workflowResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/workflow`, {
        method: "POST",
      });
      const workflow = (await workflowResponse.json()) as { id: string };
      const executeResponse = await fetch(`${baseUrl}/workflows/${workflow.id}/execute`, { method: "POST" });
      assert.equal(executeResponse.status, 200);
      return { projectId: project.id, taskId: submitted.task.id };
    };

    const first = await createExecutedProject("Hello Factory Metrics One");
    const second = await createExecutedProject("Hello Factory Metrics Two");

    const performanceResponse = await fetch(`${baseUrl}/agents/performance`);
    const performance = (await performanceResponse.json()) as {
      agents: Array<{
        agentId: string;
        runCount: number;
        succeededCount: number;
        failedCount: number;
        successRate: number;
        projectCount: number;
        taskCount: number;
        totalTokens: number;
        lastStatus: string | null;
      }>;
    };
    assert.equal(performanceResponse.status, 200);
    const architect = performance.agents.find((agent) => agent.agentId === "architect");
    const developer = performance.agents.find((agent) => agent.agentId === "developer");
    const qa = performance.agents.find((agent) => agent.agentId === "qa");
    const devops = performance.agents.find((agent) => agent.agentId === "devops");
    assert.equal((architect?.runCount ?? 0) >= 4, true);
    assert.equal(architect?.projectCount, 2);
    assert.equal(architect?.taskCount, 2);
    assert.equal((architect?.totalTokens ?? 0) > 0, true);
    assert.equal((developer?.runCount ?? 0) >= 2, true);
    assert.equal((qa?.runCount ?? 0) >= 2, true);
    assert.equal((devops?.runCount ?? 0) >= 2, true);
    assert.equal(architect?.lastStatus, "succeeded");
    assert.equal(architect?.successRate, 1);

    const architectResponse = await fetch(`${baseUrl}/agents/architect/performance`);
    const architectPerformance = (await architectResponse.json()) as { agentId: string; runCount: number };
    assert.equal(architectResponse.status, 200);
    assert.equal(architectPerformance.agentId, "architect");
    assert.equal(architectPerformance.runCount, architect?.runCount);

    const projectPerformanceResponse = await fetch(`${baseUrl}/projects/${first.projectId}/performance`);
    const projectPerformance = (await projectPerformanceResponse.json()) as {
      projectId: string;
      agents: Array<{ agentId: string; projectCount: number; taskCount: number; runCount: number }>;
    };
    assert.equal(projectPerformanceResponse.status, 200);
    assert.equal(projectPerformance.projectId, first.projectId);
    assert.equal(projectPerformance.agents.find((agent) => agent.agentId === "architect")?.projectCount, 1);
    assert.equal(projectPerformance.agents.find((agent) => agent.agentId === "architect")?.taskCount, 1);

    const taskPerformanceResponse = await fetch(`${baseUrl}/projects/${second.projectId}/tasks/${second.taskId}/performance`);
    const taskPerformance = (await taskPerformanceResponse.json()) as {
      taskId: string;
      agents: Array<{ agentId: string; taskCount: number }>;
    };
    assert.equal(taskPerformanceResponse.status, 200);
    assert.equal(taskPerformance.taskId, second.taskId);
    assert.equal(taskPerformance.agents.find((agent) => agent.agentId === "developer")?.taskCount, 1);

    const missingAgent = await fetch(`${baseUrl}/agents/missing/performance`);
    assert.equal(missingAgent.status, 404);
    const missingProject = await fetch(`${baseUrl}/projects/missing-project/performance`);
    assert.equal(missingProject.status, 404);
    const missingTask = await fetch(`${baseUrl}/projects/${first.projectId}/tasks/missing-task/performance`);
    assert.equal(missingTask.status, 404);

    await removeWorkflowContainers(first.taskId);
    await removeWorkflowContainers(second.taskId);
  });
});

test("cost and token usage is recorded for model calls", async () => {
  await withServer(async (baseUrl) => {
    const emptyResponse = await fetch(`${baseUrl}/usage`);
    const empty = (await emptyResponse.json()) as { requestCount: number; totalTokens: number; estimatedCostUsd: number };
    assert.equal(emptyResponse.status, 200);
    assert.equal(empty.requestCount, 0);
    assert.equal(empty.totalTokens, 0);
    assert.equal(empty.estimatedCostUsd, 0);

    const emptyEventsResponse = await fetch(`${baseUrl}/usage/events`);
    const emptyEvents = (await emptyEventsResponse.json()) as { events: unknown[] };
    assert.equal(emptyEventsResponse.status, 200);
    assert.equal(emptyEvents.events.length, 0);

    const completeResponse = await fetch(`${baseUrl}/llm/complete`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ messages: [{ role: "user", content: "Design Hello Factory" }] }),
    });
    const completion = (await completeResponse.json()) as {
      usage: { inputTokens: number; outputTokens: number; totalTokens: number; estimated: boolean };
    };
    assert.equal(completeResponse.status, 200);
    assert.equal(completion.usage.estimated, true);
    assert.equal(completion.usage.totalTokens, completion.usage.inputTokens + completion.usage.outputTokens);

    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Hello Factory Usage",
        description: "Build a Hello World web application displaying Hello Maigha AI Factory.",
      }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const requirementResponse = await fetch(`${baseUrl}/projects/${project.id}/requirements`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        requirement: "Build a Hello World web application displaying Hello Maigha AI Factory.",
      }),
    });
    const submitted = (await requirementResponse.json()) as { task: { id: string } };
    assert.equal(requirementResponse.status, 201);

    const usageResponse = await fetch(`${baseUrl}/usage`);
    const usage = (await usageResponse.json()) as {
      requestCount: number;
      inputTokens: number;
      outputTokens: number;
      totalTokens: number;
      estimatedCostUsd: number;
    };
    assert.equal(usage.requestCount, 2);
    assert.equal(usage.totalTokens, usage.inputTokens + usage.outputTokens);
    assert.equal(usage.estimatedCostUsd > 0, true);

    const projectUsageResponse = await fetch(`${baseUrl}/projects/${project.id}/usage`);
    const projectUsage = (await projectUsageResponse.json()) as { requestCount: number };
    assert.equal(projectUsageResponse.status, 200);
    assert.equal(projectUsage.requestCount, 1);

    const taskUsageResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/usage`);
    const taskUsage = (await taskUsageResponse.json()) as { requestCount: number };
    assert.equal(taskUsageResponse.status, 200);
    assert.equal(taskUsage.requestCount, 1);

    const architectUsageResponse = await fetch(`${baseUrl}/agents/architect/usage`);
    const architectUsage = (await architectUsageResponse.json()) as { requestCount: number };
    assert.equal(architectUsageResponse.status, 200);
    assert.equal(architectUsage.requestCount, 1);

    const developerUsageResponse = await fetch(`${baseUrl}/agents/developer/usage`);
    const developerUsage = (await developerUsageResponse.json()) as { requestCount: number };
    assert.equal(developerUsage.requestCount, 0);

    const eventsResponse = await fetch(`${baseUrl}/usage/events`);
    const events = (await eventsResponse.json()) as {
      events: Array<{ projectId: string | null; taskId: string | null; agentId: string | null; estimated: boolean }>;
    };
    assert.equal(events.events.length, 2);
    assert.equal(events.events[0]?.projectId, project.id);
    assert.equal(events.events[0]?.taskId, submitted.task.id);
    assert.equal(events.events[0]?.agentId, "architect");
    assert.equal(events.events[1]?.projectId, null);
    assert.equal(events.events[1]?.agentId, null);

    const missingProject = await fetch(`${baseUrl}/projects/missing-project/usage`);
    assert.equal(missingProject.status, 404);
    const missingTask = await fetch(`${baseUrl}/projects/${project.id}/tasks/missing-task/usage`);
    assert.equal(missingTask.status, 404);
    const missingAgent = await fetch(`${baseUrl}/agents/missing/usage`);
    assert.equal(missingAgent.status, 404);
  });
});

test("workflow execution respects the concurrent workflow limit", async () => {
  await withServer(
    async (baseUrl) => {
      const createReadyWorkflow = async (name: string) => {
        const projectResponse = await fetch(`${baseUrl}/projects`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            name,
            description: "Build a Hello World web application displaying Hello Maigha AI Factory.",
          }),
        });
        const project = (await projectResponse.json()) as { id: string };
        const requirementResponse = await fetch(`${baseUrl}/projects/${project.id}/requirements`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            requirement: "Build a Hello World web application displaying Hello Maigha AI Factory.",
          }),
        });
        const submitted = (await requirementResponse.json()) as { task: { id: string } };
        const workflowResponse = await fetch(
          `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/workflow`,
          { method: "POST" },
        );
        const workflow = (await workflowResponse.json()) as { id: string };
        return { taskId: submitted.task.id, workflowId: workflow.id };
      };

      const idleResponse = await fetch(`${baseUrl}/workflows/concurrency`);
      const idle = (await idleResponse.json()) as { maxConcurrent: number; running: number; available: number };
      assert.equal(idleResponse.status, 200);
      assert.equal(idle.maxConcurrent, 1);
      assert.equal(idle.running, 0);
      assert.equal(idle.available, 1);

      const first = await createReadyWorkflow("Hello Factory Concurrency One");
      const second = await createReadyWorkflow("Hello Factory Concurrency Two");
      const third = await createReadyWorkflow("Hello Factory Concurrency Three");

      const limitedResponse = await fetch(`${baseUrl}/workflows/execute`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ workflowIds: [second.workflowId, third.workflowId] }),
      });
      const limited = (await limitedResponse.json()) as { error: string };
      assert.equal(limitedResponse.status, 409);
      assert.equal(limited.error, "concurrency_limit_reached");

      const firstPromise = fetch(`${baseUrl}/workflows/${first.workflowId}/execute`, { method: "POST" });
      let sawRunning = false;
      for (let attempt = 0; attempt < 100; attempt += 1) {
        const statusResponse = await fetch(`${baseUrl}/workflows/concurrency`);
        const status = (await statusResponse.json()) as { running: number; available: number; workflowIds: string[] };
        if (status.running === 1 && status.available === 0 && status.workflowIds.includes(first.workflowId)) {
          sawRunning = true;
          break;
        }
        await new Promise((resolve) => setTimeout(resolve, 20));
      }
      assert.equal(sawRunning, true);

      const blockedResponse = await fetch(`${baseUrl}/workflows/${second.workflowId}/execute`, { method: "POST" });
      const blocked = (await blockedResponse.json()) as { error: string };
      assert.equal(blockedResponse.status, 409);
      assert.equal(blocked.error, "concurrency_limit_reached");

      const queueResponse = await fetch(`${baseUrl}/workflows/queue`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ workflowId: second.workflowId }),
      });
      assert.equal(queueResponse.status, 201);
      const queueBlockedResponse = await fetch(`${baseUrl}/workflows/queue/process`, { method: "POST" });
      const queueBlocked = (await queueBlockedResponse.json()) as { error: string };
      assert.equal(queueBlockedResponse.status, 409);
      assert.equal(queueBlocked.error, "concurrency_limit_reached");
      const queuedResponse = await fetch(`${baseUrl}/workflows/queue`);
      const queued = (await queuedResponse.json()) as { items: Array<{ workflowId: string; status: string }> };
      assert.equal(queued.items.find((item) => item.workflowId === second.workflowId)?.status, "queued");

      const firstResponse = await firstPromise;
      assert.equal(firstResponse.status, 200);

      const afterResponse = await fetch(`${baseUrl}/workflows/concurrency`);
      const after = (await afterResponse.json()) as { running: number; available: number };
      assert.equal(after.running, 0);
      assert.equal(after.available, 1);

      const processedResponse = await fetch(`${baseUrl}/workflows/queue/process`, { method: "POST" });
      const processed = (await processedResponse.json()) as {
        processed: Array<{ workflowId: string; status: string }>;
      };
      assert.equal(processedResponse.status, 200);
      assert.equal(processed.processed[0]?.workflowId, second.workflowId);
      assert.equal(processed.processed[0]?.status, "completed");

      await removeWorkflowContainers(first.taskId);
      await removeWorkflowContainers(second.taskId);
    },
    "300000",
    { MAX_CONCURRENT_WORKFLOWS: "1" },
  );
});

test("POST workflow queue runs queued workflows in submission order", async () => {
  await withServer(async (baseUrl) => {
    const createReadyWorkflow = async (name: string) => {
      const projectResponse = await fetch(`${baseUrl}/projects`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name,
          description: "Build a Hello World web application displaying Hello Maigha AI Factory.",
        }),
      });
      const project = (await projectResponse.json()) as { id: string };
      const requirementResponse = await fetch(`${baseUrl}/projects/${project.id}/requirements`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          requirement: "Build a Hello World web application displaying Hello Maigha AI Factory.",
        }),
      });
      const submitted = (await requirementResponse.json()) as { task: { id: string } };
      const workflowResponse = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/workflow`,
        { method: "POST" },
      );
      const workflow = (await workflowResponse.json()) as { id: string };
      return { projectId: project.id, taskId: submitted.task.id, workflowId: workflow.id };
    };

    const emptyResponse = await fetch(`${baseUrl}/workflows/queue`);
    const empty = (await emptyResponse.json()) as { items: unknown[] };
    assert.equal(emptyResponse.status, 200);
    assert.equal(empty.items.length, 0);

    const invalidResponse = await fetch(`${baseUrl}/workflows/queue`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ workflowIds: [] }),
    });
    const invalid = (await invalidResponse.json()) as { error: string };
    assert.equal(invalidResponse.status, 400);
    assert.equal(invalid.error, "invalid_workflow_queue");

    const missingResponse = await fetch(`${baseUrl}/workflows/queue`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ workflowId: "missing-workflow" }),
    });
    const missing = (await missingResponse.json()) as { error: string };
    assert.equal(missingResponse.status, 404);
    assert.equal(missing.error, "not_found");

    const missingItemResponse = await fetch(`${baseUrl}/workflows/queue/missing-item`);
    const missingItem = (await missingItemResponse.json()) as { error: string };
    assert.equal(missingItemResponse.status, 404);
    assert.equal(missingItem.error, "not_found");

    const first = await createReadyWorkflow("Hello Factory Queue One");
    const second = await createReadyWorkflow("Hello Factory Queue Two");
    const queuedResponse = await fetch(`${baseUrl}/workflows/queue`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ workflowIds: [first.workflowId, second.workflowId] }),
    });
    const queued = (await queuedResponse.json()) as {
      items: Array<{ id: string; workflowId: string; status: string }>;
    };
    assert.equal(queuedResponse.status, 201);
    assert.deepEqual(
      queued.items.map((item) => item.workflowId),
      [first.workflowId, second.workflowId],
    );
    assert.equal(queued.items.every((item) => item.status === "queued"), true);

    const duplicateResponse = await fetch(`${baseUrl}/workflows/queue`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ workflowId: first.workflowId }),
    });
    const duplicate = (await duplicateResponse.json()) as { error: string };
    assert.equal(duplicateResponse.status, 409);
    assert.equal(duplicate.error, "queue_item_active");

    const listedResponse = await fetch(`${baseUrl}/workflows/queue`);
    const listed = (await listedResponse.json()) as { items: Array<{ workflowId: string; status: string }> };
    assert.equal(listed.items.filter((item) => item.status === "queued").length, 2);

    const firstProcessResponse = await fetch(`${baseUrl}/workflows/queue/process`, { method: "POST" });
    const firstProcess = (await firstProcessResponse.json()) as {
      processed: Array<{ workflowId: string; status: string; resultStatus: string | null }>;
      items: Array<{ workflowId: string; status: string }>;
    };
    assert.equal(firstProcessResponse.status, 200);
    assert.equal(firstProcess.processed.length, 1);
    assert.equal(firstProcess.processed[0]?.workflowId, first.workflowId);
    assert.equal(firstProcess.processed[0]?.status, "completed");
    assert.equal(firstProcess.processed[0]?.resultStatus, "waiting_for_approval");
    assert.equal(
      firstProcess.items.find((item) => item.workflowId === second.workflowId)?.status,
      "queued",
    );

    const firstWorkflowResponse = await fetch(`${baseUrl}/workflows/${first.workflowId}`);
    const firstWorkflow = (await firstWorkflowResponse.json()) as { state: string; approvalStatus: string };
    assert.equal(firstWorkflow.state, "HUMAN_APPROVAL");
    assert.equal(firstWorkflow.approvalStatus, "pending");
    const secondBeforeResponse = await fetch(`${baseUrl}/workflows/${second.workflowId}`);
    const secondBefore = (await secondBeforeResponse.json()) as { state: string };
    assert.equal(secondBefore.state, "TASK_CREATED");

    const secondProcessResponse = await fetch(`${baseUrl}/workflows/queue/process`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ all: true }),
    });
    const secondProcess = (await secondProcessResponse.json()) as {
      processed: Array<{ workflowId: string; status: string; resultStatus: string | null }>;
    };
    assert.equal(secondProcessResponse.status, 200);
    assert.equal(secondProcess.processed.length, 1);
    assert.equal(secondProcess.processed[0]?.workflowId, second.workflowId);
    assert.equal(secondProcess.processed[0]?.status, "completed");
    assert.equal(secondProcess.processed[0]?.resultStatus, "waiting_for_approval");

    const secondWorkflowResponse = await fetch(`${baseUrl}/workflows/${second.workflowId}`);
    const secondWorkflow = (await secondWorkflowResponse.json()) as { state: string };
    assert.equal(secondWorkflow.state, "HUMAN_APPROVAL");

    const storedResponse = await fetch(`${baseUrl}/workflows/queue/${queued.items[0]?.id ?? ""}`);
    const stored = (await storedResponse.json()) as { workflowId: string; status: string };
    assert.equal(storedResponse.status, 200);
    assert.equal(stored.workflowId, first.workflowId);
    assert.equal(stored.status, "completed");

    const idleProcessResponse = await fetch(`${baseUrl}/workflows/queue/process`, { method: "POST" });
    const idleProcess = (await idleProcessResponse.json()) as { processed: unknown[] };
    assert.equal(idleProcessResponse.status, 200);
    assert.equal(idleProcess.processed.length, 0);

    await removeWorkflowContainers(first.taskId);
    await removeWorkflowContainers(second.taskId);
  });
});

test("GET agent resources tracks allocations while workflows run", async () => {
  await withServer(async (baseUrl) => {
    const idleResponse = await fetch(`${baseUrl}/agents/resources`);
    const idle = (await idleResponse.json()) as {
      agents: Array<{ agentId: string; status: string; activeCount: number; completedCount: number }>;
    };
    assert.equal(idleResponse.status, 200);
    assert.deepEqual(
      idle.agents.map((agent) => agent.agentId),
      ["architect", "developer", "qa", "devops"],
    );
    assert.equal(idle.agents.every((agent) => agent.status === "idle" && agent.activeCount === 0), true);

    const missingResponse = await fetch(`${baseUrl}/agents/missing/resources`);
    const missing = (await missingResponse.json()) as { error: string };
    assert.equal(missingResponse.status, 404);
    assert.equal(missing.error, "not_found");

    const createReadyWorkflow = async (name: string) => {
      const projectResponse = await fetch(`${baseUrl}/projects`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name,
          description: "Build a Hello World web application displaying Hello Maigha AI Factory.",
        }),
      });
      const project = (await projectResponse.json()) as { id: string };
      const requirementResponse = await fetch(`${baseUrl}/projects/${project.id}/requirements`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          requirement: "Build a Hello World web application displaying Hello Maigha AI Factory.",
        }),
      });
      const submitted = (await requirementResponse.json()) as { task: { id: string } };
      const workflowResponse = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/workflow`,
        { method: "POST" },
      );
      const workflow = (await workflowResponse.json()) as { id: string };
      return { projectId: project.id, taskId: submitted.task.id, workflowId: workflow.id };
    };

    const architectAfterRequirement = await fetch(`${baseUrl}/agents/architect/resources`);
    const architectIdle = (await architectAfterRequirement.json()) as {
      status: string;
      completedCount: number;
    };
    assert.equal(architectAfterRequirement.status, 200);
    assert.equal(architectIdle.status, "idle");

    const first = await createReadyWorkflow("Hello Factory Resources One");
    const second = await createReadyWorkflow("Hello Factory Resources Two");
    const afterRequirements = await fetch(`${baseUrl}/agents/architect/resources`);
    const architectUsed = (await afterRequirements.json()) as { status: string; completedCount: number };
    assert.equal(architectUsed.status, "idle");
    assert.equal(architectUsed.completedCount >= 2, true);

    let sawBusy = false;
    let sawParallelAllocation = false;
    const executePromise = fetch(`${baseUrl}/workflows/execute`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ workflowIds: [first.workflowId, second.workflowId] }),
    });

    const pollUntil = Date.now() + 20000;
    while (Date.now() < pollUntil) {
      const snapshotResponse = await fetch(`${baseUrl}/agents/resources`);
      const snapshot = (await snapshotResponse.json()) as {
        agents: Array<{
          agentId: string;
          status: string;
          activeCount: number;
          allocations: Array<{ taskId: string; projectId: string }>;
        }>;
      };
      if (snapshot.agents.some((agent) => agent.status === "busy" && agent.activeCount > 0)) {
        sawBusy = true;
      }
      if (snapshot.agents.some((agent) => agent.activeCount >= 2)) {
        sawParallelAllocation = true;
      }
      if (sawBusy && sawParallelAllocation) {
        break;
      }
      await new Promise((resolve) => setTimeout(resolve, 20));
    }

    const executeResponse = await executePromise;
    assert.equal(executeResponse.status, 200);
    assert.equal(sawBusy, true);
    assert.equal(sawParallelAllocation, true);

    const afterResponse = await fetch(`${baseUrl}/agents/resources`);
    const after = (await afterResponse.json()) as {
      agents: Array<{ agentId: string; status: string; activeCount: number; completedCount: number }>;
    };
    assert.equal(afterResponse.status, 200);
    assert.equal(after.agents.every((agent) => agent.status === "idle" && agent.activeCount === 0), true);
    assert.equal(after.agents.every((agent) => agent.completedCount > 0), true);

    await removeWorkflowContainers(first.taskId);
    await removeWorkflowContainers(second.taskId);
  });
});

test("POST workflows execute runs workflows for multiple projects in parallel", async () => {
  await withServer(async (baseUrl, workspaceRoot) => {
    const createReadyWorkflow = async (name: string) => {
      const projectResponse = await fetch(`${baseUrl}/projects`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name,
          description: "Build a Hello World web application displaying Hello Maigha AI Factory.",
        }),
      });
      const project = (await projectResponse.json()) as { id: string };
      const requirementResponse = await fetch(`${baseUrl}/projects/${project.id}/requirements`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          requirement: "Build a Hello World web application displaying Hello Maigha AI Factory.",
        }),
      });
      const submitted = (await requirementResponse.json()) as { task: { id: string } };
      const workflowResponse = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/workflow`,
        { method: "POST" },
      );
      const workflow = (await workflowResponse.json()) as { id: string };
      return { projectId: project.id, taskId: submitted.task.id, workflowId: workflow.id };
    };

    const invalidResponse = await fetch(`${baseUrl}/workflows/execute`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ workflowIds: [] }),
    });
    const invalid = (await invalidResponse.json()) as { error: string };
    assert.equal(invalidResponse.status, 400);
    assert.equal(invalid.error, "invalid_workflow_execution");

    const missingResponse = await fetch(`${baseUrl}/workflows/execute`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ workflowIds: ["missing-workflow"] }),
    });
    const missing = (await missingResponse.json()) as { error: string };
    assert.equal(missingResponse.status, 404);
    assert.equal(missing.error, "not_found");

    const first = await createReadyWorkflow("Hello Factory One");
    const second = await createReadyWorkflow("Hello Factory Two");

    try {
      const started = Date.now();
      const executeResponse = await fetch(`${baseUrl}/workflows/execute`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ workflowIds: [first.workflowId, second.workflowId] }),
      });
      const executed = (await executeResponse.json()) as {
        executions: Array<{
          workflowId: string;
          result: {
            status: string;
            error: string | null;
            workflow: { state: string; approvalStatus: string; projectId: string; taskId: string };
          } | null;
        }>;
      };
      const elapsed = Date.now() - started;
      assert.equal(executeResponse.status, 200);
      assert.equal(executed.executions.length, 2);
      assert.equal(executed.executions[0]?.workflowId, first.workflowId);
      assert.equal(executed.executions[1]?.workflowId, second.workflowId);
      assert.equal(executed.executions[0]?.result?.status, "waiting_for_approval");
      assert.equal(executed.executions[1]?.result?.status, "waiting_for_approval");
      assert.equal(executed.executions[0]?.result?.workflow.state, "HUMAN_APPROVAL");
      assert.equal(executed.executions[1]?.result?.workflow.state, "HUMAN_APPROVAL");
      assert.equal(executed.executions[0]?.result?.workflow.projectId, first.projectId);
      assert.equal(executed.executions[1]?.result?.workflow.projectId, second.projectId);
      assert.equal(executed.executions[0]?.result?.error, null);
      assert.equal(executed.executions[1]?.result?.error, null);
      assert.equal(elapsed > 0, true);

      const firstStart = await fetch(`${baseUrl}/projects/${first.projectId}/tasks/${first.taskId}/docker/start`);
      const secondStart = await fetch(`${baseUrl}/projects/${second.projectId}/tasks/${second.taskId}/docker/start`);
      const firstRuns = (await firstStart.json()) as {
        runs: Array<{ result: { dockerStart?: { hostPort: number; running: boolean; containerName: string } } }>;
      };
      const secondRuns = (await secondStart.json()) as {
        runs: Array<{ result: { dockerStart?: { hostPort: number; running: boolean; containerName: string } } }>;
      };
      const firstPort = firstRuns.runs.find((run) => run.result.dockerStart)?.result.dockerStart?.hostPort;
      const secondPort = secondRuns.runs.find((run) => run.result.dockerStart)?.result.dockerStart?.hostPort;
      assert.equal(firstRuns.runs.some((run) => run.result.dockerStart?.running === true), true);
      assert.equal(secondRuns.runs.some((run) => run.result.dockerStart?.running === true), true);
      assert.equal(typeof firstPort, "number");
      assert.equal(typeof secondPort, "number");
      assert.notEqual(firstPort, secondPort);

      const firstInspect = execFileSync("docker", ["inspect", composeContainerNameFor(first.taskId), "--format", "{{.State.Running}}"], {
        encoding: "utf8",
        windowsHide: true,
      });
      const secondInspect = execFileSync(
        "docker",
        ["inspect", composeContainerNameFor(second.taskId), "--format", "{{.State.Running}}"],
        { encoding: "utf8", windowsHide: true },
      );
      assert.equal(firstInspect.trim(), "true");
      assert.equal(secondInspect.trim(), "true");

      const workspacesResponse = await fetch(`${baseUrl}/workspaces`);
      const workspaces = (await workspacesResponse.json()) as {
        workspaces: Array<{ projectId: string; taskId: string; workspacePath: string }>;
      };
      assert.equal(
        workspaces.workspaces.some(
          (workspace) => workspace.projectId === first.projectId && workspace.taskId === first.taskId,
        ),
        true,
      );
      assert.equal(
        workspaces.workspaces.some(
          (workspace) => workspace.projectId === second.projectId && workspace.taskId === second.taskId,
        ),
        true,
      );
      assert.equal(
        readFileSync(join(workspaceRoot, first.projectId, first.taskId, "server.js"), "utf8").includes(
          "Hello Maigha AI Factory",
        ),
        true,
      );
      assert.equal(
        readFileSync(join(workspaceRoot, second.projectId, second.taskId, "server.js"), "utf8").includes(
          "Hello Maigha AI Factory",
        ),
        true,
      );

      const runningResponse = await fetch(`${baseUrl}/workflows/executions`);
      const running = (await runningResponse.json()) as { workflowIds: string[] };
      assert.equal(runningResponse.status, 200);
      assert.equal(running.workflowIds.includes(first.workflowId), false);
      assert.equal(running.workflowIds.includes(second.workflowId), false);
    } finally {
      await removeWorkflowContainers(first.taskId);
      await removeWorkflowContainers(second.taskId);
    }
  });
});

test("POST workflow execute runs the software development workflow through approval", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Hello Factory" }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const taskResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title: "Build a Hello World web application",
        description: "Build a Hello World web application displaying Hello Maigha AI Factory.",
      }),
    });
    const task = (await taskResponse.json()) as { id: string };
    const createdResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${task.id}/workflow`, {
      method: "POST",
    });
    const created = (await createdResponse.json()) as { id: string; state: string };
    assert.equal(created.state, "TASK_CREATED");

    try {
      const executeResponse = await fetch(`${baseUrl}/workflows/${created.id}/execute`, { method: "POST" });
      const executed = (await executeResponse.json()) as {
        status: string;
        error: string | null;
        workflow: { state: string; approvalStatus: string; taskId: string };
        steps: Array<{ state: string; status: string }>;
      };
      assert.equal(executeResponse.status, 200);
      assert.equal(executed.status, "waiting_for_approval");
      assert.equal(executed.error, null);
      assert.equal(executed.workflow.state, "HUMAN_APPROVAL");
      assert.equal(executed.workflow.approvalStatus, "pending");
      assert.equal(executed.steps.some((step) => step.state === "ARCHITECTURE" && step.status === "succeeded"), true);
      assert.equal(executed.steps.some((step) => step.state === "CONTAINER_TEST" && step.status === "succeeded"), true);

      const waitingResponse = await fetch(`${baseUrl}/workflows/${created.id}/execute`, { method: "POST" });
      const waiting = (await waitingResponse.json()) as { status: string; workflow: { state: string } };
      assert.equal(waitingResponse.status, 200);
      assert.equal(waiting.status, "waiting_for_approval");
      assert.equal(waiting.workflow.state, "HUMAN_APPROVAL");

      const blockedResponse = await fetch(`${baseUrl}/workflows/${created.id}/advance`, { method: "POST" });
      const blocked = (await blockedResponse.json()) as { error: string };
      assert.equal(blockedResponse.status, 409);
      assert.equal(blocked.error, "approval_required");

      const approveResponse = await fetch(`${baseUrl}/workflows/${created.id}/approve`, { method: "POST" });
      assert.equal(approveResponse.status, 200);

      const completeResponse = await fetch(`${baseUrl}/workflows/${created.id}/execute`, { method: "POST" });
      const completed = (await completeResponse.json()) as {
        status: string;
        workflow: { state: string; approvalStatus: string };
      };
      assert.equal(completeResponse.status, 200);
      assert.equal(completed.status, "completed");
      assert.equal(completed.workflow.state, "COMPLETED");
      assert.equal(completed.workflow.approvalStatus, "approved");

      const composeRunsResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${task.id}/docker/compose/start`);
      const composeRuns = (await composeRunsResponse.json()) as {
        runs: Array<{
          agentId: string;
          result: { dockerComposeStart?: { containerName: string; running: boolean; greetingFound: boolean } };
        }>;
      };
      assert.equal(composeRunsResponse.status, 200);
      assert.equal(composeRuns.runs.some((run) => run.agentId === "docker-compose-start"), true);
      assert.equal(
        composeRuns.runs.some((run) => run.result.dockerComposeStart?.containerName === composeContainerNameFor(task.id)),
        true,
      );
      assert.equal(composeRuns.runs.some((run) => run.result.dockerComposeStart?.running === true), true);

      const healthRuns = await fetch(`${baseUrl}/projects/${project.id}/tasks/${task.id}/docker/health`);
      const health = (await healthRuns.json()) as {
        runs: Array<{ result: { dockerHealth?: { greetingFound: boolean; healthy: boolean; containerName: string } } }>;
      };
      assert.equal(health.runs.some((run) => run.result.dockerHealth?.greetingFound === true), true);
      assert.equal(health.runs.some((run) => run.result.dockerHealth?.healthy === true), true);
      assert.equal(
        health.runs.some((run) => run.result.dockerHealth?.containerName === composeContainerNameFor(task.id)),
        true,
      );

      const logRunsResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${task.id}/docker/logs`);
      const logRuns = (await logRunsResponse.json()) as {
        runs: Array<{ result: { dockerLogs?: { containerName: string; startupFound: boolean } } }>;
      };
      assert.equal(logRunsResponse.status, 200);
      assert.equal(
        logRuns.runs.some((run) => run.result.dockerLogs?.containerName === composeContainerNameFor(task.id)),
        true,
      );
      assert.equal(logRuns.runs.some((run) => run.result.dockerLogs?.startupFound === true), true);

      const historyResponse = await fetch(`${baseUrl}/workflows/${created.id}/history`);
      const history = (await historyResponse.json()) as { events: Array<{ event: string; toState: string }> };
      assert.equal(history.events.some((event) => event.event === "approval_requested"), true);
      assert.equal(history.events.some((event) => event.toState === "COMPLETED"), true);
    } finally {
      await removeWorkflowContainers(task.id);
    }
  });
});

test("POST workflow execute returns 404 for a missing workflow", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/workflows/missing-workflow/execute`, { method: "POST" });
    const body = (await response.json()) as { error: string };
    assert.equal(response.status, 404);
    assert.equal(body.error, "not_found");
  });
});

test("POST workflow advance waits for human approval before deployment", async () => {
  await withServer(async (baseUrl) => {
    const workflowId = await createWorkflowAtApproval(baseUrl);
    const approvalResponse = await fetch(`${baseUrl}/workflows/${workflowId}/approval`);
    const approval = (await approvalResponse.json()) as {
      state: string;
      approvalStatus: string;
      approvalRequired: boolean;
    };
    assert.equal(approvalResponse.status, 200);
    assert.equal(approval.state, "HUMAN_APPROVAL");
    assert.equal(approval.approvalStatus, "pending");
    assert.equal(approval.approvalRequired, true);

    const blockedResponse = await fetch(`${baseUrl}/workflows/${workflowId}/advance`, { method: "POST" });
    const blocked = (await blockedResponse.json()) as { error: string; workflow: { state: string } };
    assert.equal(blockedResponse.status, 409);
    assert.equal(blocked.error, "approval_required");
    assert.equal(blocked.workflow.state, "HUMAN_APPROVAL");

    const rejectResponse = await fetch(`${baseUrl}/workflows/${workflowId}/reject`, { method: "POST" });
    const rejected = (await rejectResponse.json()) as { state: string; approvalStatus: string };
    assert.equal(rejectResponse.status, 200);
    assert.equal(rejected.approvalStatus, "rejected");
    assert.equal(rejected.state, "HUMAN_APPROVAL");

    const rejectedAdvance = await fetch(`${baseUrl}/workflows/${workflowId}/advance`, { method: "POST" });
    const rejectedBody = (await rejectedAdvance.json()) as { error: string };
    assert.equal(rejectedAdvance.status, 409);
    assert.equal(rejectedBody.error, "approval_required");

    const approveResponse = await fetch(`${baseUrl}/workflows/${workflowId}/approve`, { method: "POST" });
    const approved = (await approveResponse.json()) as { approvalStatus: string; state: string };
    assert.equal(approveResponse.status, 200);
    assert.equal(approved.approvalStatus, "approved");
    assert.equal(approved.state, "HUMAN_APPROVAL");

    const advanceResponse = await fetch(`${baseUrl}/workflows/${workflowId}/advance`, { method: "POST" });
    const advanced = (await advanceResponse.json()) as { state: string; approvalStatus: string };
    assert.equal(advanceResponse.status, 200);
    assert.equal(advanced.state, "DEPLOYMENT");
    assert.equal(advanced.approvalStatus, "approved");

    const historyResponse = await fetch(`${baseUrl}/workflows/${workflowId}/history`);
    const history = (await historyResponse.json()) as { events: Array<{ event: string }> };
    assert.equal(history.events.some((event) => event.event === "approval_requested"), true);
    assert.equal(history.events.some((event) => event.event === "rejected"), true);
    assert.equal(history.events.some((event) => event.event === "approved"), true);
  });
});

test("POST workflow approve rejects a decision before HUMAN_APPROVAL", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Hello Factory" }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const taskResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "Write the greeting" }),
    });
    const task = (await taskResponse.json()) as { id: string };
    const createdResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${task.id}/workflow`, {
      method: "POST",
    });
    const created = (await createdResponse.json()) as { id: string };
    const response = await fetch(`${baseUrl}/workflows/${created.id}/approve`, { method: "POST" });
    const body = (await response.json()) as { error: string };
    assert.equal(response.status, 409);
    assert.equal(body.error, "approval_not_pending");
  });
});

test("workflow approval returns 404 for a missing workflow", async () => {
  await withServer(async (baseUrl) => {
    const approvalResponse = await fetch(`${baseUrl}/workflows/missing-workflow/approval`);
    const approveResponse = await fetch(`${baseUrl}/workflows/missing-workflow/approve`, { method: "POST" });
    const rejectResponse = await fetch(`${baseUrl}/workflows/missing-workflow/reject`, { method: "POST" });
    assert.equal(approvalResponse.status, 404);
    assert.equal(approveResponse.status, 404);
    assert.equal(rejectResponse.status, 404);
  });
});

test("POST workflow recover restores a timed-out stage and allows advance", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Hello Factory" }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const taskResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "Write the greeting" }),
    });
    const task = (await taskResponse.json()) as { id: string };
    const createdResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${task.id}/workflow`, {
      method: "POST",
    });
    const created = (await createdResponse.json()) as { id: string };

    await new Promise((resolve) => {
      setTimeout(resolve, 80);
    });
    const timeoutResponse = await fetch(`${baseUrl}/workflows/${created.id}/timeout`);
    const timedOut = (await timeoutResponse.json()) as { timedOut: boolean };
    assert.equal(timedOut.timedOut, true);

    const planResponse = await fetch(`${baseUrl}/workflows/${created.id}/recovery`);
    const plan = (await planResponse.json()) as { action: string; reason: string; recoverable: boolean };
    assert.equal(planResponse.status, 200);
    assert.equal(plan.recoverable, true);
    assert.equal(plan.action, "restore");
    assert.equal(plan.reason, "timed_out");

    const listedResponse = await fetch(`${baseUrl}/workflows/recovery`);
    const listed = (await listedResponse.json()) as { workflows: Array<{ id: string }> };
    assert.equal(listedResponse.status, 200);
    assert.equal(listed.workflows.some((workflow) => workflow.id === created.id), true);

    const recoverResponse = await fetch(`${baseUrl}/workflows/${created.id}/recover`, { method: "POST" });
    const recovered = (await recoverResponse.json()) as {
      recovered: boolean;
      action: string;
      reason: string;
      workflow: { state: string; timedOut: boolean; humanInterventionRequired: boolean; retryCount: number };
    };
    assert.equal(recoverResponse.status, 200);
    assert.equal(recovered.recovered, true);
    assert.equal(recovered.action, "restore");
    assert.equal(recovered.reason, "timed_out");
    assert.equal(recovered.workflow.state, "TASK_CREATED");
    assert.equal(recovered.workflow.timedOut, false);
    assert.equal(recovered.workflow.humanInterventionRequired, false);
    assert.equal(recovered.workflow.retryCount, 0);

    const advanceResponse = await fetch(`${baseUrl}/workflows/${created.id}/advance`, { method: "POST" });
    const advanced = (await advanceResponse.json()) as { state: string };
    assert.equal(advanceResponse.status, 200);
    assert.equal(advanced.state, "ARCHITECTURE");

    const historyResponse = await fetch(`${baseUrl}/workflows/${created.id}/history`);
    const history = (await historyResponse.json()) as { events: Array<{ event: string }> };
    assert.equal(history.events.some((event) => event.event === "recovered"), true);
  }, "40");
});

test("POST workflow recover restores a workflow stopped by the retry limit", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Hello Factory" }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const taskResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "Write the greeting" }),
    });
    const task = (await taskResponse.json()) as { id: string };
    const createdResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${task.id}/workflow`, {
      method: "POST",
    });
    const created = (await createdResponse.json()) as { id: string };

    for (let attempt = 0; attempt < 4; attempt += 1) {
      await fetch(`${baseUrl}/workflows/${created.id}/retry`, { method: "POST" });
    }

    const recoverResponse = await fetch(`${baseUrl}/workflows/${created.id}/recover`, { method: "POST" });
    const recovered = (await recoverResponse.json()) as {
      action: string;
      reason: string;
      workflow: { retryCount: number; humanInterventionRequired: boolean; state: string };
    };
    assert.equal(recoverResponse.status, 200);
    assert.equal(recovered.action, "restore");
    assert.equal(recovered.reason, "human_intervention");
    assert.equal(recovered.workflow.retryCount, 0);
    assert.equal(recovered.workflow.humanInterventionRequired, false);
    assert.equal(recovered.workflow.state, "TASK_CREATED");

    const retryResponse = await fetch(`${baseUrl}/workflows/${created.id}/retry`, { method: "POST" });
    const retried = (await retryResponse.json()) as { retryCount: number };
    assert.equal(retryResponse.status, 200);
    assert.equal(retried.retryCount, 1);
  });
});

test("POST workflow recover resumes an unfinished workflow from stored state", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Hello Factory" }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const taskResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "Write the greeting" }),
    });
    const task = (await taskResponse.json()) as { id: string };
    const createdResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${task.id}/workflow`, {
      method: "POST",
    });
    const created = (await createdResponse.json()) as { id: string };
    const advanceResponse = await fetch(`${baseUrl}/workflows/${created.id}/advance`, { method: "POST" });
    assert.equal(advanceResponse.status, 200);

    const recoverResponse = await fetch(`${baseUrl}/workflows/${created.id}/recover`, { method: "POST" });
    const recovered = (await recoverResponse.json()) as {
      action: string;
      reason: string;
      workflow: { state: string };
    };
    assert.equal(recoverResponse.status, 200);
    assert.equal(recovered.action, "resume");
    assert.equal(recovered.reason, "stored_state");
    assert.equal(recovered.workflow.state, "ARCHITECTURE");
  });
});

test("POST workflow recover rejects a completed workflow", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Hello Factory" }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const taskResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "Write the greeting" }),
    });
    const task = (await taskResponse.json()) as { id: string };
    const createdResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${task.id}/workflow`, {
      method: "POST",
    });
    const created = (await createdResponse.json()) as { id: string };

    for (let step = 0; step < 6; step += 1) {
      const advanceResponse = await fetch(`${baseUrl}/workflows/${created.id}/advance`, { method: "POST" });
      assert.equal(advanceResponse.status, 200);
    }
    const approveResponse = await fetch(`${baseUrl}/workflows/${created.id}/approve`, { method: "POST" });
    assert.equal(approveResponse.status, 200);
    for (let step = 0; step < 2; step += 1) {
      const advanceResponse = await fetch(`${baseUrl}/workflows/${created.id}/advance`, { method: "POST" });
      assert.equal(advanceResponse.status, 200);
    }

    const recoverResponse = await fetch(`${baseUrl}/workflows/${created.id}/recover`, { method: "POST" });
    const recovered = (await recoverResponse.json()) as { error: string };
    assert.equal(recoverResponse.status, 409);
    assert.equal(recovered.error, "recovery_not_available");
  });
});

test("workflow recovery returns 404 for a missing workflow", async () => {
  await withServer(async (baseUrl) => {
    const planResponse = await fetch(`${baseUrl}/workflows/missing-workflow/recovery`);
    const recoverResponse = await fetch(`${baseUrl}/workflows/missing-workflow/recover`, { method: "POST" });
    assert.equal(planResponse.status, 404);
    assert.equal(recoverResponse.status, 404);
  });
});

test("GET workflow history records create, advance, retry, and timeout events", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Hello Factory" }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const taskResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "Write the greeting" }),
    });
    const task = (await taskResponse.json()) as { id: string };
    const createdResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${task.id}/workflow`, {
      method: "POST",
    });
    const created = (await createdResponse.json()) as { id: string };

    const advanceResponse = await fetch(`${baseUrl}/workflows/${created.id}/advance`, { method: "POST" });
    assert.equal(advanceResponse.status, 200);
    const retryResponse = await fetch(`${baseUrl}/workflows/${created.id}/retry`, { method: "POST" });
    assert.equal(retryResponse.status, 200);

    const historyResponse = await fetch(`${baseUrl}/workflows/${created.id}/history`);
    const history = (await historyResponse.json()) as {
      workflowId: string;
      events: Array<{ event: string; fromState: string; toState: string }>;
    };
    assert.equal(historyResponse.status, 200);
    assert.equal(history.workflowId, created.id);
    assert.deepEqual(
      history.events.map((event) => event.event),
      ["created", "advanced", "retried"],
    );
    assert.equal(history.events[0]?.toState, "TASK_CREATED");
    assert.equal(history.events[1]?.fromState, "TASK_CREATED");
    assert.equal(history.events[1]?.toState, "ARCHITECTURE");
    assert.equal(history.events[2]?.toState, "ARCHITECTURE");
  });
});

test("GET workflow history returns 404 for a missing workflow", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/workflows/missing-workflow/history`);
    const body = (await response.json()) as { error: string };
    assert.equal(response.status, 404);
    assert.equal(body.error, "not_found");
  });
});

test("GET workflow timeout marks an expired stage and blocks further progress", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Hello Factory" }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const taskResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "Write the greeting" }),
    });
    const task = (await taskResponse.json()) as { id: string };
    const createdResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${task.id}/workflow`, {
      method: "POST",
    });
    const created = (await createdResponse.json()) as { id: string; timedOut: boolean };
    assert.equal(created.timedOut, false);

    const freshResponse = await fetch(`${baseUrl}/workflows/${created.id}/timeout`);
    const fresh = (await freshResponse.json()) as { timedOut: boolean; timeoutMs: number };
    assert.equal(freshResponse.status, 200);
    assert.equal(fresh.timedOut, false);
    assert.equal(fresh.timeoutMs, 40);

    await new Promise((resolve) => {
      setTimeout(resolve, 80);
    });

    const expiredResponse = await fetch(`${baseUrl}/workflows/${created.id}/timeout`);
    const expired = (await expiredResponse.json()) as {
      timedOut: boolean;
      humanInterventionRequired: boolean;
      state: string;
    };
    assert.equal(expiredResponse.status, 200);
    assert.equal(expired.timedOut, true);
    assert.equal(expired.humanInterventionRequired, true);
    assert.equal(expired.state, "TASK_CREATED");

    const advanceResponse = await fetch(`${baseUrl}/workflows/${created.id}/advance`, { method: "POST" });
    const advance = (await advanceResponse.json()) as { error: string };
    assert.equal(advanceResponse.status, 409);
    assert.equal(advance.error, "workflow_timed_out");

    const retryResponse = await fetch(`${baseUrl}/workflows/${created.id}/retry`, { method: "POST" });
    const retry = (await retryResponse.json()) as { error: string };
    assert.equal(retryResponse.status, 409);
    assert.equal(retry.error, "workflow_timed_out");
  }, "40");
});

test("GET workflow timeout returns 404 for a missing workflow", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/workflows/missing-workflow/timeout`);
    const body = (await response.json()) as { error: string };
    assert.equal(response.status, 404);
    assert.equal(body.error, "not_found");
  });
});

test("POST workflow retry allows three retries and then requires human intervention", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Hello Factory" }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const taskResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "Write the greeting" }),
    });
    const task = (await taskResponse.json()) as { id: string };
    const createdResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${task.id}/workflow`, {
      method: "POST",
    });
    const created = (await createdResponse.json()) as { id: string; retryCount: number };

    assert.equal(created.retryCount, 0);

    const retryCounts: number[] = [];
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const retryResponse = await fetch(`${baseUrl}/workflows/${created.id}/retry`, { method: "POST" });
      const retried = (await retryResponse.json()) as {
        state: string;
        retryCount: number;
        humanInterventionRequired: boolean;
      };
      assert.equal(retryResponse.status, 200);
      assert.equal(retried.state, "TASK_CREATED");
      assert.equal(retried.humanInterventionRequired, false);
      retryCounts.push(retried.retryCount);
    }
    assert.deepEqual(retryCounts, [1, 2, 3]);

    const blockedResponse = await fetch(`${baseUrl}/workflows/${created.id}/retry`, { method: "POST" });
    const blocked = (await blockedResponse.json()) as {
      error: string;
      workflow: { retryCount: number; humanInterventionRequired: boolean; state: string };
    };
    assert.equal(blockedResponse.status, 409);
    assert.equal(blocked.error, "retry_limit_reached");
    assert.equal(blocked.workflow.retryCount, 3);
    assert.equal(blocked.workflow.humanInterventionRequired, true);
    assert.equal(blocked.workflow.state, "TASK_CREATED");

    const advancedResponse = await fetch(`${baseUrl}/workflows/${created.id}/advance`, { method: "POST" });
    const advanced = (await advancedResponse.json()) as {
      state: string;
      retryCount: number;
      humanInterventionRequired: boolean;
    };
    assert.equal(advancedResponse.status, 200);
    assert.equal(advanced.state, "ARCHITECTURE");
    assert.equal(advanced.retryCount, 0);
    assert.equal(advanced.humanInterventionRequired, false);
  });
});

test("POST workflow retry returns 404 for a missing workflow", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/workflows/missing-workflow/retry`, { method: "POST" });
    const body = (await response.json()) as { error: string };
    assert.equal(response.status, 404);
    assert.equal(body.error, "not_found");
  });
});

test("POST workflow advance follows the next-state dependency", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Hello Factory" }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const taskResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "Write the greeting" }),
    });
    const task = (await taskResponse.json()) as { id: string };
    const createdResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${task.id}/workflow`, {
      method: "POST",
    });
    const created = (await createdResponse.json()) as { id: string; state: string };

    const dependenciesResponse = await fetch(`${baseUrl}/workflows/${created.id}/dependencies`);
    const dependencies = (await dependenciesResponse.json()) as {
      state: string;
      dependsOn: string | null;
      nextState: string | null;
    };
    assert.equal(dependenciesResponse.status, 200);
    assert.equal(dependencies.state, "TASK_CREATED");
    assert.equal(dependencies.dependsOn, null);
    assert.equal(dependencies.nextState, "ARCHITECTURE");

    const skippedResponse = await fetch(`${baseUrl}/workflows/${created.id}/advance`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ state: "TESTING" }),
    });
    const skipped = (await skippedResponse.json()) as { error: string };
    assert.equal(skippedResponse.status, 409);
    assert.equal(skipped.error, "dependency_not_met");

    const advancedResponse = await fetch(`${baseUrl}/workflows/${created.id}/advance`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ state: "ARCHITECTURE" }),
    });
    const advanced = (await advancedResponse.json()) as { id: string; state: string };
    assert.equal(advancedResponse.status, 200);
    assert.equal(advanced.state, "ARCHITECTURE");

    const nextResponse = await fetch(`${baseUrl}/workflows/${created.id}/advance`, { method: "POST" });
    const next = (await nextResponse.json()) as { state: string };
    assert.equal(nextResponse.status, 200);
    assert.equal(next.state, "DEVELOPMENT");

    const loadedResponse = await fetch(`${baseUrl}/workflows/${created.id}`);
    const loaded = (await loadedResponse.json()) as { state: string };
    assert.equal(loaded.state, "DEVELOPMENT");
  });
});

test("POST workflow creates TASK_CREATED state for a project task", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Hello Factory" }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const taskResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "Write the greeting" }),
    });
    const task = (await taskResponse.json()) as { id: string };

    const createdResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${task.id}/workflow`, {
      method: "POST",
    });
    const created = (await createdResponse.json()) as {
      id: string;
      projectId: string;
      taskId: string;
      state: string;
    };
    assert.equal(createdResponse.status, 201);
    assert.equal(created.projectId, project.id);
    assert.equal(created.taskId, task.id);
    assert.equal(created.state, "TASK_CREATED");

    const repeatedResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${task.id}/workflow`, {
      method: "POST",
    });
    const repeated = (await repeatedResponse.json()) as { id: string; state: string };
    assert.equal(repeatedResponse.status, 200);
    assert.equal(repeated.id, created.id);
    assert.equal(repeated.state, "TASK_CREATED");

    const loadedResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks/${task.id}/workflow`);
    const loaded = (await loadedResponse.json()) as { id: string; state: string };
    assert.equal(loadedResponse.status, 200);
    assert.equal(loaded.id, created.id);
    assert.equal(loaded.state, "TASK_CREATED");

    const byIdResponse = await fetch(`${baseUrl}/workflows/${created.id}`);
    const byId = (await byIdResponse.json()) as { id: string; state: string };
    assert.equal(byIdResponse.status, 200);
    assert.equal(byId.id, created.id);
    assert.equal(byId.state, "TASK_CREATED");
  });
});

test("GET workflow returns 404 before a workflow is created", async () => {
  await withServer(async (baseUrl) => {
    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Hello Factory" }),
    });
    const project = (await projectResponse.json()) as { id: string };
    const taskResponse = await fetch(`${baseUrl}/projects/${project.id}/tasks`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "Write the greeting" }),
    });
    const task = (await taskResponse.json()) as { id: string };
    const response = await fetch(`${baseUrl}/projects/${project.id}/tasks/${task.id}/workflow`);
    const body = (await response.json()) as { error: string };

    assert.equal(response.status, 404);
    assert.equal(body.error, "not_found");
  });
});

test("GET /agents lists the four workflow agents", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/agents`);
    const body = (await response.json()) as {
      agents: Array<{ id: string; stage: string; name: string }>;
    };

    assert.equal(response.status, 200);
    assert.deepEqual(
      body.agents.map((agent) => agent.id),
      ["architect", "developer", "qa", "devops"],
    );
    assert.equal(body.agents[0]?.stage, "ARCHITECTURE");
    assert.equal(body.agents[3]?.name, "DevOps Agent");

    const detailResponse = await fetch(`${baseUrl}/agents/developer`);
    const detail = (await detailResponse.json()) as { id: string; stage: string };
    assert.equal(detailResponse.status, 200);
    assert.equal(detail.id, "developer");
    assert.equal(detail.stage, "DEVELOPMENT");

    const missingResponse = await fetch(`${baseUrl}/agents/unknown`);
    const missing = (await missingResponse.json()) as { error: string };
    assert.equal(missingResponse.status, 404);
    assert.equal(missing.error, "not_found");
  });
});

async function withGithubServer(
  run: (baseUrl: string) => Promise<void>,
  token = "test-token",
  extraEnv: NodeJS.ProcessEnv = {},
): Promise<void> {
  const github = createHttpServer((request, response) => {
    const url = new URL(request.url ?? "/", "http://127.0.0.1");
    const authorized = request.headers.authorization === "Bearer test-token";
    const send = (status: number, body: unknown): void => {
      response.writeHead(status, { "content-type": "application/json" });
      response.end(JSON.stringify(body));
    };
    if (!authorized) {
      send(401, { message: "Bad credentials" });
      return;
    }
    if (request.method === "GET" && url.pathname === "/user") {
      send(200, { login: "factory-user" });
      return;
    }
    if (request.method === "GET" && url.pathname === "/orgs/MaighaInc/repos") {
      send(200, [
        {
          name: "MaighaAgentFactory",
          full_name: "MaighaInc/MaighaAgentFactory",
          html_url: "https://github.com/MaighaInc/MaighaAgentFactory",
          default_branch: "main",
          private: false,
          owner: { login: "MaighaInc" },
        },
      ]);
      return;
    }
    if (request.method === "GET" && url.pathname === "/repos/MaighaInc/MaighaAgentFactory") {
      send(200, {
        name: "MaighaAgentFactory",
        full_name: "MaighaInc/MaighaAgentFactory",
        html_url: "https://github.com/MaighaInc/MaighaAgentFactory",
        default_branch: "main",
        private: false,
        owner: { login: "MaighaInc" },
      });
      return;
    }
    if (request.method === "GET" && url.pathname === "/repos/MaighaInc/missing-repo") {
      send(404, { message: "Not Found" });
      return;
    }
    if (request.method === "POST" && url.pathname === "/repos/MaighaInc/MaighaAgentFactory/pulls") {
      const chunks: Buffer[] = [];
      request.on("data", (chunk: Buffer) => {
        chunks.push(chunk);
      });
      request.on("end", () => {
        const body = JSON.parse(Buffer.concat(chunks).toString("utf8")) as {
          title?: string;
          head?: string;
          base?: string;
        };
        send(201, {
          number: 7,
          title: body.title ?? "Publish generated work",
          html_url: "https://github.com/MaighaInc/MaighaAgentFactory/pull/7",
          state: "open",
          head: { ref: body.head ?? "" },
          base: { ref: body.base ?? "main" },
        });
      });
      return;
    }
    if (request.method === "GET" && url.pathname === "/repos/MaighaInc/MaighaAgentFactory/pulls") {
      send(200, []);
      return;
    }
    if (request.method === "POST" && url.pathname === "/orgs/MaighaInc/repos") {
      const chunks: Buffer[] = [];
      request.on("data", (chunk: Buffer) => {
        chunks.push(chunk);
      });
      request.on("end", () => {
        const body = JSON.parse(Buffer.concat(chunks).toString("utf8")) as { name?: string; private?: boolean };
        send(201, {
          name: body.name ?? "created-repo",
          full_name: `MaighaInc/${body.name ?? "created-repo"}`,
          html_url: `https://github.com/MaighaInc/${body.name ?? "created-repo"}`,
          default_branch: "main",
          private: body.private !== false,
          owner: { login: "MaighaInc" },
        });
      });
      return;
    }
    send(404, { message: "Not Found" });
  });

  await new Promise<void>((resolve) => {
    github.listen(0, "127.0.0.1", () => resolve());
  });
  const address = github.address() as AddressInfo;
  try {
    await withServer(async (baseUrl) => {
      await run(baseUrl);
    }, "300000", {
      GITHUB_TOKEN: token,
      GITHUB_OWNER: "MaighaInc",
      GITHUB_API_URL: `http://127.0.0.1:${address.port}`,
      ...extraEnv,
    });
  } finally {
    await new Promise<void>((resolve, reject) => {
      github.close((error) => {
        if (error) {
          reject(error);
          return;
        }
        resolve();
      });
    });
  }
}

test("GET /github/status reports a missing token without exposing credentials", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/github/status`);
    const body = (await response.json()) as {
      owner: string;
      tokenConfigured: boolean;
      login: string | null;
      ready: boolean;
    };
    assert.equal(response.status, 200);
    assert.equal(body.owner, "MaighaInc");
    assert.equal(body.tokenConfigured, false);
    assert.equal(body.login, null);
    assert.equal(body.ready, false);
    assert.equal("token" in body, false);
  });
});

test("GitHub repository integration links and creates project repositories", async () => {
  await withGithubServer(async (baseUrl) => {
    const statusResponse = await fetch(`${baseUrl}/github/status`);
    const status = (await statusResponse.json()) as { login: string; ready: boolean; tokenConfigured: boolean };
    assert.equal(statusResponse.status, 200);
    assert.equal(status.login, "factory-user");
    assert.equal(status.ready, true);
    assert.equal(status.tokenConfigured, true);
    assert.equal(JSON.stringify(status).includes("test-token"), false);

    const listedResponse = await fetch(`${baseUrl}/github/repositories`);
    const listed = (await listedResponse.json()) as { repositories: Array<{ fullName: string }> };
    assert.equal(listedResponse.status, 200);
    assert.equal(listed.repositories[0]?.fullName, "MaighaInc/MaighaAgentFactory");

    const projectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Hello Factory", description: "GitHub project" }),
    });
    const project = (await projectResponse.json()) as { id: string };

    const missingLink = await fetch(`${baseUrl}/projects/${project.id}/github`);
    const missingBody = (await missingLink.json()) as { error: string };
    assert.equal(missingLink.status, 404);
    assert.equal(missingBody.error, "github_not_linked");

    const linkResponse = await fetch(`${baseUrl}/projects/${project.id}/github`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ owner: "MaighaInc", name: "MaighaAgentFactory" }),
    });
    const linked = (await linkResponse.json()) as {
      owner: string;
      name: string;
      fullName: string;
      htmlUrl: string;
      defaultBranch: string;
      private: boolean;
    };
    assert.equal(linkResponse.status, 201);
    assert.equal(linked.fullName, "MaighaInc/MaighaAgentFactory");
    assert.equal(linked.defaultBranch, "main");
    assert.equal(linked.private, false);

    const readResponse = await fetch(`${baseUrl}/projects/${project.id}/github`);
    const read = (await readResponse.json()) as { fullName: string };
    assert.equal(readResponse.status, 200);
    assert.equal(read.fullName, "MaighaInc/MaighaAgentFactory");

    const again = await fetch(`${baseUrl}/projects/${project.id}/github`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ owner: "MaighaInc", name: "MaighaAgentFactory" }),
    });
    const againBody = (await again.json()) as { error: string };
    assert.equal(again.status, 409);
    assert.equal(againBody.error, "github_already_linked");

    const createdProjectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Hello Factory", description: "Created repository" }),
    });
    const createdProject = (await createdProjectResponse.json()) as { id: string };
    const createResponse = await fetch(`${baseUrl}/projects/${createdProject.id}/github/create`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "hello-factory-created" }),
    });
    const created = (await createResponse.json()) as { fullName: string; private: boolean };
    assert.equal(createResponse.status, 201);
    assert.equal(created.fullName, "MaighaInc/hello-factory-created");
    assert.equal(created.private, true);

    const missingRepoProjectResponse = await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Missing Repo" }),
    });
    const missingRepoProject = (await missingRepoProjectResponse.json()) as { id: string };
    const missingRepo = await fetch(`${baseUrl}/projects/${missingRepoProject.id}/github`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ owner: "MaighaInc", name: "missing-repo" }),
    });
    const missingRepoBody = (await missingRepo.json()) as { error: string };
    assert.equal(missingRepo.status, 404);
    assert.equal(missingRepoBody.error, "github_repository_not_found");
  });
});

test("POST feature branch publishes generated work to the linked repository", async () => {
  const remoteRoot = mkdtempSync(join(tmpdir(), "maigha-git-remote-"));
  const remotePath = join(remoteRoot, "MaighaInc", "MaighaAgentFactory.git");
  mkdirSync(join(remoteRoot, "MaighaInc"), { recursive: true });
  execFileSync("git", ["init", "--bare", remotePath], { encoding: "utf8" });

  try {
    await withGithubServer(async (baseUrl) => {
      const projectResponse = await fetch(`${baseUrl}/projects`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: "Hello Factory",
          description: "Build a Hello World web application displaying Hello Maigha AI Factory.",
        }),
      });
      const project = (await projectResponse.json()) as { id: string };

      const requirementResponse = await fetch(`${baseUrl}/projects/${project.id}/requirements`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          requirement: "Build a Hello World web application displaying Hello Maigha AI Factory.",
        }),
      });
      const submitted = (await requirementResponse.json()) as { task: { id: string } };

      const missingLink = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/github/branch`,
        { method: "POST" },
      );
      const missingLinkBody = (await missingLink.json()) as { error: string };
      assert.equal(missingLink.status, 409);
      assert.equal(missingLinkBody.error, "github_not_linked");

      const linkResponse = await fetch(`${baseUrl}/projects/${project.id}/github`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ owner: "MaighaInc", name: "MaighaAgentFactory" }),
      });
      assert.equal(linkResponse.status, 201);

      const missingWorkspace = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/github/branch`,
        { method: "POST" },
      );
      const missingWorkspaceBody = (await missingWorkspace.json()) as { error: string };
      assert.equal(missingWorkspace.status, 409);
      assert.equal(missingWorkspaceBody.error, "workspace_required");

      const developerResponse = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/developer`,
        { method: "POST" },
      );
      assert.equal(developerResponse.status, 200);

      const unpublished = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/github/branch`,
      );
      const unpublishedBody = (await unpublished.json()) as { error: string };
      assert.equal(unpublished.status, 404);
      assert.equal(unpublishedBody.error, "branch_not_published");

      const publishResponse = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/github/branch`,
        { method: "POST" },
      );
      const published = (await publishResponse.json()) as {
        branch: string;
        commit: string;
        remoteUrl: string;
        taskId: string;
      };
      assert.equal(publishResponse.status, 200);
      assert.equal(published.branch, `feature/${submitted.task.id}`);
      assert.equal(published.taskId, submitted.task.id);
      assert.equal(published.remoteUrl.includes("test-token"), false);

      const remoteCommit = execFileSync("git", ["rev-parse", published.branch], {
        cwd: remotePath,
        encoding: "utf8",
      }).trim();
      const remoteFile = execFileSync("git", ["show", `${published.branch}:server.js`], {
        cwd: remotePath,
        encoding: "utf8",
      });
      assert.equal(remoteCommit, published.commit);
      assert.equal(remoteFile.includes("Hello Maigha AI Factory"), true);

      const readResponse = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/github/branch`,
      );
      const read = (await readResponse.json()) as { branch: string; commit: string };
      assert.equal(readResponse.status, 200);
      assert.equal(read.branch, published.branch);
      assert.equal(read.commit, published.commit);
    }, "test-token", { GITHUB_GIT_BASE_URL: remoteRoot.replace(/\\/g, "/") });
  } finally {
    rmSync(remoteRoot, { recursive: true, force: true });
  }
});

test("POST pull request opens a review for a published feature branch", async () => {
  const remoteRoot = mkdtempSync(join(tmpdir(), "maigha-git-pr-"));
  const remotePath = join(remoteRoot, "MaighaInc", "MaighaAgentFactory.git");
  const seedPath = join(remoteRoot, "seed");
  mkdirSync(join(remoteRoot, "MaighaInc"), { recursive: true });
  mkdirSync(seedPath, { recursive: true });
  execFileSync("git", ["init", "--bare", remotePath], { encoding: "utf8" });
  execFileSync("git", ["init", "-b", "main"], { cwd: seedPath, encoding: "utf8" });
  execFileSync("git", ["config", "user.name", "Maigha Agent Factory"], { cwd: seedPath, encoding: "utf8" });
  execFileSync("git", ["config", "user.email", "factory@local"], { cwd: seedPath, encoding: "utf8" });
  writeFileSync(join(seedPath, "README.md"), "Maigha Agent Factory\n");
  execFileSync("git", ["add", "README.md"], { cwd: seedPath, encoding: "utf8" });
  execFileSync("git", ["commit", "-m", "Initialize repository"], { cwd: seedPath, encoding: "utf8" });
  execFileSync("git", ["push", remotePath, "main"], { cwd: seedPath, encoding: "utf8" });
  const mainCommit = execFileSync("git", ["rev-parse", "main"], { cwd: remotePath, encoding: "utf8" }).trim();

  try {
    await withGithubServer(async (baseUrl) => {
      const projectResponse = await fetch(`${baseUrl}/projects`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: "Hello Factory",
          description: "Build a Hello World web application displaying Hello Maigha AI Factory.",
        }),
      });
      const project = (await projectResponse.json()) as { id: string };

      const requirementResponse = await fetch(`${baseUrl}/projects/${project.id}/requirements`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          requirement: "Build a Hello World web application displaying Hello Maigha AI Factory.",
        }),
      });
      const submitted = (await requirementResponse.json()) as { task: { id: string } };

      const missingLink = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/github/pull-request`,
        { method: "POST" },
      );
      const missingLinkBody = (await missingLink.json()) as { error: string };
      assert.equal(missingLink.status, 409);
      assert.equal(missingLinkBody.error, "github_not_linked");

      const linkResponse = await fetch(`${baseUrl}/projects/${project.id}/github`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ owner: "MaighaInc", name: "MaighaAgentFactory" }),
      });
      assert.equal(linkResponse.status, 201);

      const missingBranch = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/github/pull-request`,
        { method: "POST" },
      );
      const missingBranchBody = (await missingBranch.json()) as { error: string };
      assert.equal(missingBranch.status, 409);
      assert.equal(missingBranchBody.error, "branch_not_published");

      const missingPull = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/github/pull-request`,
      );
      const missingPullBody = (await missingPull.json()) as { error: string };
      assert.equal(missingPull.status, 404);
      assert.equal(missingPullBody.error, "pull_request_not_found");

      const developerResponse = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/developer`,
        { method: "POST" },
      );
      assert.equal(developerResponse.status, 200);

      const publishResponse = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/github/branch`,
        { method: "POST" },
      );
      assert.equal(publishResponse.status, 200);

      const openResponse = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/github/pull-request`,
        { method: "POST" },
      );
      const opened = (await openResponse.json()) as {
        number: number;
        title: string;
        htmlUrl: string;
        state: string;
        head: string;
        base: string;
        commit: string;
      };
      assert.equal(openResponse.status, 201);
      assert.equal(opened.number, 7);
      assert.equal(opened.state, "open");
      assert.equal(opened.head, `feature/${submitted.task.id}`);
      assert.equal(opened.base, "main");
      assert.equal(opened.htmlUrl, "https://github.com/MaighaInc/MaighaAgentFactory/pull/7");
      assert.equal(JSON.stringify(opened).includes("test-token"), false);

      const remoteCommit = execFileSync("git", ["rev-parse", opened.head], {
        cwd: remotePath,
        encoding: "utf8",
      }).trim();
      const remoteFile = execFileSync("git", ["show", `${opened.head}:server.js`], {
        cwd: remotePath,
        encoding: "utf8",
      });
      const mergeBase = execFileSync("git", ["merge-base", "main", opened.head], {
        cwd: remotePath,
        encoding: "utf8",
      }).trim();
      assert.equal(remoteCommit, opened.commit);
      assert.equal(remoteFile.includes("Hello Maigha AI Factory"), true);
      assert.equal(mergeBase, mainCommit);

      const readResponse = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/github/pull-request`,
      );
      const read = (await readResponse.json()) as { number: number; head: string };
      assert.equal(readResponse.status, 200);
      assert.equal(read.number, 7);
      assert.equal(read.head, opened.head);

      const againResponse = await fetch(
        `${baseUrl}/projects/${project.id}/tasks/${submitted.task.id}/github/pull-request`,
        { method: "POST" },
      );
      const again = (await againResponse.json()) as { number: number };
      assert.equal(againResponse.status, 200);
      assert.equal(again.number, 7);
    }, "test-token", { GITHUB_GIT_BASE_URL: remoteRoot.replace(/\\/g, "/") });
  } finally {
    rmSync(remoteRoot, { recursive: true, force: true });
  }
});

test("unknown routes return 404", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/missing`);
    const body = (await response.json()) as { error: string };

    assert.equal(response.status, 404);
    assert.equal(body.error, "not_found");
  });
});
