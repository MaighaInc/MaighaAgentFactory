import { loadConfig } from "./config.js";
import { describeLlmStatus } from "./llm/create-provider.js";
import { createLogger } from "./logger.js";
import { openProjectStore } from "./projects/store.js";
import { startFactoryServer } from "./server.js";

export async function startFoundation(): Promise<void> {
  const config = loadConfig();
  const logger = createLogger(config.logLevel);
  const projects = openProjectStore(config.databasePath);

  const llm = describeLlmStatus(config);
  logger.info("factory foundation ready", {
    factoryName: config.factoryName,
    nodeEnv: config.nodeEnv,
    nodeVersion: process.version,
    llmProvider: llm.provider,
    llmModel: llm.model,
    llmReady: llm.ready,
  });

  const server = await startFactoryServer(config, logger, projects);
  server.on("close", () => {
    projects.close();
  });
}

startFoundation().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown startup error";
  console.error(JSON.stringify({ time: new Date().toISOString(), level: "error", message }));
  process.exitCode = 1;
});
