export type LogLevel = "debug" | "info" | "warn" | "error";

export interface FactoryConfig {
  nodeEnv: string;
  logLevel: LogLevel;
  factoryName: string;
  apiHost: string;
  apiPort: number;
  databasePath: string;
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

export function loadConfig(env: NodeJS.ProcessEnv = process.env): FactoryConfig {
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
  };
}
