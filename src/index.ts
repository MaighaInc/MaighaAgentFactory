import { loadConfig } from "./config.js";
import { createLogger } from "./logger.js";

export function startFoundation(): void {
  const config = loadConfig();
  const logger = createLogger(config.logLevel);

  logger.info("factory foundation ready", {
    factoryName: config.factoryName,
    nodeEnv: config.nodeEnv,
    nodeVersion: process.version,
  });
}

startFoundation();
