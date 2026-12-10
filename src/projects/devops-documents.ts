import type { AgentArtifact } from "../agents/architect.js";
import type { DockerBuildResult } from "./docker-build.js";

export function dockerBuildReportArtifact(input: {
  status: "succeeded" | "failed";
  imageTag: string | null;
  imageId: string | null;
  message: string;
}): AgentArtifact {
  return {
    name: "docker-build-report.json",
    content: JSON.stringify(
      {
        status: input.status,
        imageTag: input.imageTag,
        imageId: input.imageId,
        message: input.message,
      },
      null,
      2,
    ),
  };
}

export function dockerBuildReportFromResult(built: DockerBuildResult): AgentArtifact {
  return dockerBuildReportArtifact({
    status: "succeeded",
    imageTag: built.imageTag,
    imageId: built.imageId,
    message: "Docker image build succeeded.",
  });
}

export function dockerBuildFailureReport(message: string): AgentArtifact {
  return dockerBuildReportArtifact({
    status: "failed",
    imageTag: null,
    imageId: null,
    message,
  });
}

export function deploymentReportMarkdown(input: {
  status: string;
  summary: string;
  containerName: string | null;
  image: string | null;
  hostPort: number | null;
  running: boolean | null;
}): string {
  return [
    "# Deployment report",
    "",
    "## Summary",
    "",
    input.summary,
    "",
    "## Result",
    "",
    `- Status: ${input.status}`,
    `- Container: ${input.containerName ?? "Not started"}`,
    `- Image: ${input.image ?? "Not recorded"}`,
    `- Host port: ${input.hostPort === null ? "Not recorded" : String(input.hostPort)}`,
    `- Running: ${input.running === null ? "Not recorded" : input.running ? "Yes" : "No"}`,
    "",
  ].join("\n");
}

export function deploymentReportArtifact(input: {
  status: string;
  summary: string;
  containerName: string | null;
  image: string | null;
  hostPort: number | null;
  running: boolean | null;
}): AgentArtifact {
  return {
    name: "deployment-report.md",
    content: deploymentReportMarkdown(input),
  };
}
