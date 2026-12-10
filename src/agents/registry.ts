import { architectAgentId } from "./architect.js";
import { developerAgentId } from "./developer.js";
import { devopsAgentId } from "./devops.js";
import { qaAgentId } from "./qa.js";

export type WorkflowStage = "ARCHITECTURE" | "DEVELOPMENT" | "TESTING" | "DOCKER_BUILD";

export interface RegisteredAgent {
  id: string;
  name: string;
  stage: WorkflowStage;
  responsibility: string;
}

export const registeredAgents: RegisteredAgent[] = [
  {
    id: architectAgentId,
    name: "Architect Agent",
    stage: "ARCHITECTURE",
    responsibility: "Produce architecture documentation and acceptance criteria.",
  },
  {
    id: developerAgentId,
    name: "Developer Agent",
    stage: "DEVELOPMENT",
    responsibility: "Generate application source files and repair returned defects.",
  },
  {
    id: qaAgentId,
    name: "QA Agent",
    stage: "TESTING",
    responsibility: "Plan tests, execute them, and report defects.",
  },
  {
    id: devopsAgentId,
    name: "DevOps Agent",
    stage: "DOCKER_BUILD",
    responsibility: "Generate Docker files for the generated application.",
  },
];

export function listRegisteredAgents(): RegisteredAgent[] {
  return registeredAgents.map((agent) => ({ ...agent }));
}

export function findRegisteredAgent(agentId: string): RegisteredAgent | undefined {
  return registeredAgents.find((agent) => agent.id === agentId);
}
