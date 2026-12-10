export type LogLevel = "debug" | "info" | "warn" | "error";

export interface FactoryConfig {
  nodeEnv: string;
  logLevel: LogLevel;
  factoryName: string;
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

export function loadConfig(env: NodeJS.ProcessEnv = process.env): FactoryConfig {
  return {
    nodeEnv: env.NODE_ENV && env.NODE_ENV !== "" ? env.NODE_ENV : "development",
    logLevel: readLogLevel(env.LOG_LEVEL),
    factoryName:
      env.FACTORY_NAME && env.FACTORY_NAME !== ""
        ? env.FACTORY_NAME
        : "Maigha AI Agent Factory",
  };
}
