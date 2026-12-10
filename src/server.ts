import { createServer, type Server } from "node:http";
import type { FactoryConfig } from "./config.js";
import { buildHealthResponse } from "./health.js";
import type { createLogger } from "./logger.js";

type Logger = ReturnType<typeof createLogger>;

function sendJson(
  response: import("node:http").ServerResponse,
  statusCode: number,
  body: unknown,
): void {
  response.writeHead(statusCode, { "content-type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(body));
}

export function createFactoryServer(config: FactoryConfig, logger: Logger): Server {
  return createServer((request, response) => {
    const method = request.method ?? "GET";
    const url = new URL(request.url ?? "/", `http://${config.apiHost}`);

    logger.info("request received", {
      method,
      path: url.pathname,
    });

    if (method === "GET" && url.pathname === "/health") {
      sendJson(response, 200, buildHealthResponse(config.factoryName));
      return;
    }

    sendJson(response, 404, { error: "not_found" });
  });
}

export function startFactoryServer(
  config: FactoryConfig,
  logger: Logger,
  port: number = config.apiPort,
): Promise<Server> {
  const server = createFactoryServer(config, logger);

  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, config.apiHost, () => {
      const address = server.address();
      const listeningPort = address && typeof address === "object" ? address.port : port;
      logger.info("api listening", {
        host: config.apiHost,
        port: listeningPort,
      });
      resolve(server);
    });
  });
}
