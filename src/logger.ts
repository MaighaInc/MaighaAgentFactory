import type { LogLevel } from "./config.js";

const rank: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

export interface LogFields {
  [key: string]: string | number | boolean | null;
}

export function createLogger(minLevel: LogLevel) {
  function write(level: LogLevel, message: string, fields: LogFields = {}): void {
    if (rank[level] < rank[minLevel]) {
      return;
    }

    const entry = {
      time: new Date().toISOString(),
      level,
      message,
      ...fields,
    };

    const line = JSON.stringify(entry);
    if (level === "error") {
      console.error(line);
      return;
    }

    console.log(line);
  }

  return {
    debug: (message: string, fields?: LogFields) => write("debug", message, fields),
    info: (message: string, fields?: LogFields) => write("info", message, fields),
    warn: (message: string, fields?: LogFields) => write("warn", message, fields),
    error: (message: string, fields?: LogFields) => write("error", message, fields),
  };
}
