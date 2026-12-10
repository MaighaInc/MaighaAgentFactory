import { loadConfig } from "./config.js";
import { createLogger } from "./logger.js";
import { startFactoryServer } from "./server.js";

export async function startFoundation(): Promise<void> {
  const config = loadConfig();
  const logger = createLogger(config.logLevel);

  logger.info("factory foundation ready", {
    factoryName: config.factoryName,
    nodeEnv: config.nodeEnv,
    nodeVersion: process.version,
  });

  await startFactoryServer(config, logger);
}

startFoundation().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown startup error";
  console.error(JSON.stringify({ time: new Date().toISOString(), level: "error", message }));
  process.exitCode = 1;
});
