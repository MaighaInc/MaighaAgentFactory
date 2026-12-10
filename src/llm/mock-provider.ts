import type { LlmCompletionRequest, LlmCompletionResult, LlmProvider } from "./types.js";
import { LlmError } from "./types.js";
import { estimateUsage } from "./usage.js";

export function createMockProvider(model: string): LlmProvider {
  return {
    id: "mock",
    model,
    async complete(request: LlmCompletionRequest): Promise<LlmCompletionResult> {
      const lastUser = [...request.messages].reverse().find((message) => message.role === "user");
      if (!lastUser) {
        throw new LlmError("invalid_llm", "A user message is required.");
      }

      const architectRequest = request.messages.some(
        (message) => message.role === "system" && message.content.includes("You are the Architect Agent"),
      );
      const developerRequest = request.messages.some(
        (message) => message.role === "system" && message.content.includes("You are the Developer Agent"),
      );
      const qaRequest = request.messages.some(
        (message) => message.role === "system" && message.content.includes("You are the QA Agent"),
      );
      const devopsRequest = request.messages.some(
        (message) => message.role === "system" && message.content.includes("You are the DevOps Agent"),
      );

      let text = `Mock completion for: ${lastUser.content}`;
      if (architectRequest) {
        text = JSON.stringify({
          summary: `Architecture for the submitted task.`,
          architecture: `A small web application that satisfies this requirement: ${lastUser.content}`,
          acceptanceCriteria: [
            "The design covers the submitted requirement.",
            "The acceptance criteria can be checked after implementation.",
          ],
        });
      } else if (qaRequest) {
        text = JSON.stringify({
          summary: "Verify the generated Hello World application displays Hello Maigha AI Factory.",
          cases: [
            {
              id: "QA-1",
              name: "Generated package can start",
              check: "Confirm package.json defines a start script that runs server.js.",
              expected: "package.json includes node server.js.",
            },
            {
              id: "QA-2",
              name: "Greeting is displayed",
              check: "Start the generated application and request the home page.",
              expected: "The response displays Hello Maigha AI Factory.",
            },
          ],
        });
      } else if (devopsRequest) {
        text = JSON.stringify({
          files: [
            {
              path: "Dockerfile",
              content: [
                "FROM node:22-alpine",
                "WORKDIR /app",
                "COPY package.json server.js README.md ./",
                "ENV PORT=3802",
                "EXPOSE 3802",
                'CMD ["node", "server.js"]',
                "",
              ].join("\n"),
            },
            {
              path: ".dockerignore",
              content: "node_modules\n.git\n",
            },
            {
              path: "docker-compose.yml",
              content: [
                "services:",
                "  app:",
                "    build: .",
                "    ports:",
                '      - "3802:3802"',
                "    environment:",
                '      PORT: "3802"',
                "    mem_limit: 256m",
                "    cpus: 0.5",
                "    pids_limit: 64",
                "",
              ].join("\n"),
            },
          ],
        });
      } else if (developerRequest) {
        text = JSON.stringify({
          files: [
            {
              path: "package.json",
              content: JSON.stringify(
                {
                  name: "hello-maigha-factory",
                  version: "0.1.0",
                  private: true,
                  type: "module",
                  scripts: { start: "node server.js" },
                },
                null,
                2,
              ),
            },
            {
              path: "server.js",
              content: [
                'import { createServer } from "node:http";',
                "",
                "const server = createServer((_request, response) => {",
                '  response.writeHead(200, { "content-type": "text/html; charset=utf-8" });',
                '  response.end("<!doctype html><html><body><h1>Hello Maigha AI Factory</h1></body></html>");',
                "});",
                "",
                'const port = Number(process.env.PORT ?? "3802");',
                'server.listen(port, "0.0.0.0", () => {',
                '  console.log("Hello Maigha AI Factory listening on " + port);',
                "});",
                "",
              ].join("\n"),
            },
            {
              path: "README.md",
              content: "# Hello Maigha AI Factory\n\nGenerated from the stored architecture.\n",
            },
          ],
        });
      }

      return {
        provider: "mock",
        model,
        text,
        usage: estimateUsage(request.messages, text),
      };
    },
  };
}
