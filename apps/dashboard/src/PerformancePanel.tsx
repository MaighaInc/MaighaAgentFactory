import { useCallback, useEffect, useState } from "react";
import {
  fetchAgentPerformance,
  fetchAgentPerformanceList,
  fetchProjectPerformance,
  fetchTaskPerformance,
  formatSuccessRate,
  type AgentPerformance,
} from "./performance";
import { formatEstimatedCost } from "./usage";

type PerformanceState =
  | { kind: "loading" }
  | { kind: "ready"; agents: AgentPerformance[]; selected: AgentPerformance | null }
  | { kind: "error"; message: string };

export function PerformancePanel({
  projectId,
  taskId,
}: {
  projectId?: string | null;
  taskId?: string | null;
}) {
  const [state, setState] = useState<PerformanceState>({ kind: "loading" });

  const loadPerformance = useCallback(
    async (signal?: AbortSignal) => {
      setState({ kind: "loading" });
      try {
        const agents =
          projectId && taskId
            ? await fetchTaskPerformance(projectId, taskId, signal)
            : projectId
              ? await fetchProjectPerformance(projectId, signal)
              : await fetchAgentPerformanceList(signal);
        if (signal?.aborted) {
          return;
        }
        setState({ kind: "ready", agents, selected: null });
      } catch (error: unknown) {
        if (signal?.aborted) {
          return;
        }
        const message = error instanceof Error ? error.message : "Performance request failed.";
        setState({ kind: "error", message });
      }
    },
    [projectId, taskId],
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadPerformance(controller.signal);
    return () => controller.abort();
  }, [loadPerformance]);

  async function handleSelectAgent(agentId: string): Promise<void> {
    if (state.kind !== "ready") {
      return;
    }
    try {
      const selected =
        projectId || taskId
          ? (state.agents.find((agent) => agent.agentId === agentId) ?? null)
          : await fetchAgentPerformance(agentId);
      setState({ ...state, selected });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Agent performance could not be loaded.";
      setState({ kind: "error", message });
    }
  }

  const scope = taskId ? "Selected task" : projectId ? "Selected project" : "All projects";

  return (
    <section aria-labelledby="agent-performance-heading" className="mt-6 rounded-lg border border-stone-200 bg-stone-50 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 id="agent-performance-heading" className="text-base font-semibold">
            Agent performance
          </h3>
          <p className="mt-1 text-sm text-stone-600">{scope}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            void loadPerformance();
          }}
          className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium text-stone-800"
        >
          Refresh performance
        </button>
      </div>

      {state.kind === "loading" ? <p className="mt-3 text-sm text-stone-600">Loading agent performance…</p> : null}

      {state.kind === "error" ? (
        <p role="alert" className="mt-3 text-sm text-red-700">
          Agent performance is unavailable. {state.message}
        </p>
      ) : null}

      {state.kind === "ready" ? (
        <>
          <div className="mt-3 overflow-x-auto rounded-lg border border-stone-200 bg-white">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
                <tr>
                  <th className="px-3 py-2 font-medium">Agent</th>
                  <th className="px-3 py-2 font-medium">Runs</th>
                  <th className="px-3 py-2 font-medium">Success</th>
                  <th className="px-3 py-2 font-medium">Average duration</th>
                  <th className="px-3 py-2 font-medium">Tokens</th>
                  <th className="px-3 py-2 font-medium">Cost</th>
                  <th className="px-3 py-2 font-medium">Last status</th>
                </tr>
              </thead>
              <tbody>
                {state.agents.map((agent) => (
                  <tr key={agent.agentId} className="border-t border-stone-200">
                    <td className="px-3 py-2">
                      <button
                        type="button"
                        onClick={() => {
                          void handleSelectAgent(agent.agentId);
                        }}
                        className="font-medium text-stone-900 underline-offset-2 hover:underline"
                      >
                        {agent.name}
                      </button>
                    </td>
                    <td className="px-3 py-2 text-stone-800">{agent.runCount}</td>
                    <td className="px-3 py-2 text-stone-800">{formatSuccessRate(agent.successRate)}</td>
                    <td className="px-3 py-2 text-stone-800">{agent.averageDurationMs} ms</td>
                    <td className="px-3 py-2 text-stone-800">{agent.totalTokens}</td>
                    <td className="px-3 py-2 text-stone-800">{formatEstimatedCost(agent.estimatedCostUsd)}</td>
                    <td className="px-3 py-2 text-stone-800">{agent.lastStatus ?? "None"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {state.selected ? (
            <dl className="mt-4 grid gap-3 sm:grid-cols-2">
              <Metric label="Selected agent" value={state.selected.name} />
              <Metric label="Succeeded" value={String(state.selected.succeededCount)} />
              <Metric label="Failed" value={String(state.selected.failedCount)} />
              <Metric label="Total duration" value={`${state.selected.totalDurationMs} ms`} />
              <Metric label="Projects" value={String(state.selected.projectCount)} />
              <Metric label="Tasks" value={String(state.selected.taskCount)} />
              <Metric label="Last run" value={state.selected.lastRunAt ?? "None"} />
            </dl>
          ) : (
            <p className="mt-3 text-sm text-stone-600">Select an agent to view its performance details.</p>
          )}
        </>
      ) : null}
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-stone-500">{label}</dt>
      <dd className="text-sm font-medium text-stone-900">{value}</dd>
    </div>
  );
}
