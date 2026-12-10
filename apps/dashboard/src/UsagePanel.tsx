import { useCallback, useEffect, useState } from "react";
import { fetchProjects, type ProjectRecord } from "./projects";
import {
  fetchProjectUsage,
  fetchUsageEvents,
  fetchUsageSummary,
  formatEstimatedCost,
  type UsageEvent,
  type UsageSummary,
} from "./usage";

interface ProjectUsageRow {
  project: ProjectRecord;
  usage: UsageSummary;
}

type UsageState =
  | { kind: "loading" }
  | { kind: "ready"; summary: UsageSummary; events: UsageEvent[]; projects: ProjectUsageRow[] }
  | { kind: "error"; message: string };

export function UsagePanel({ compact = false }: { compact?: boolean }) {
  const [state, setState] = useState<UsageState>({ kind: "loading" });

  const loadUsage = useCallback(async (signal?: AbortSignal) => {
    setState({ kind: "loading" });
    try {
      const [summary, events, projects] = await Promise.all([
        fetchUsageSummary(signal),
        fetchUsageEvents(signal),
        fetchProjects(),
      ]);
      const projectUsage = await Promise.all(
        projects.map(async (project) => ({
          project,
          usage: await fetchProjectUsage(project.id, signal),
        })),
      );
      if (signal?.aborted) {
        return;
      }
      setState({ kind: "ready", summary, events, projects: projectUsage });
    } catch (error: unknown) {
      if (signal?.aborted) {
        return;
      }
      const message = error instanceof Error ? error.message : "Usage request failed.";
      setState({ kind: "error", message });
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadUsage(controller.signal);
    return () => controller.abort();
  }, [loadUsage]);

  return (
    <section aria-labelledby={compact ? "dashboard-usage-heading" : "usage-heading"} className="mt-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h3 id={compact ? "dashboard-usage-heading" : "usage-heading"} className="text-base font-semibold">
          Model usage and cost
        </h3>
        <button
          type="button"
          onClick={() => {
            void loadUsage();
          }}
          className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium text-stone-800"
        >
          Refresh usage
        </button>
      </div>

      {state.kind === "loading" ? <p className="mt-3 text-sm text-stone-600">Loading model usage…</p> : null}

      {state.kind === "error" ? (
        <p role="alert" className="mt-3 text-sm text-red-700">
          Model usage is unavailable. {state.message}
        </p>
      ) : null}

      {state.kind === "ready" ? (
        <>
          <dl className="mt-3 grid gap-3 rounded-lg border border-stone-200 bg-stone-50 p-4 sm:grid-cols-2">
            <UsageField label="Requests" value={String(state.summary.requestCount)} />
            <UsageField label="Input tokens" value={String(state.summary.inputTokens)} />
            <UsageField label="Output tokens" value={String(state.summary.outputTokens)} />
            <UsageField label="Total tokens" value={String(state.summary.totalTokens)} />
            <UsageField label="Estimated cost" value={formatEstimatedCost(state.summary.estimatedCostUsd)} />
            <UsageField
              label="Cost rates"
              value={`${state.summary.inputCostPerMillion} / ${state.summary.outputCostPerMillion} per million`}
            />
          </dl>

          {compact ? null : (
            <>
              <h4 className="mt-6 text-sm font-semibold">Project usage</h4>
              {state.projects.length === 0 ? (
                <p className="mt-2 text-sm text-stone-600">No projects yet.</p>
              ) : (
                <ul className="mt-2 divide-y divide-stone-200 rounded-lg border border-stone-200">
                  {state.projects.map((row) => (
                    <li key={row.project.id} className="px-3 py-2 text-sm text-stone-800">
                      <span className="font-medium">{row.project.name}</span>
                      {`: ${row.usage.requestCount} requests, ${row.usage.totalTokens} tokens, ${formatEstimatedCost(row.usage.estimatedCostUsd)}`}
                    </li>
                  ))}
                </ul>
              )}

              <h4 className="mt-6 text-sm font-semibold">Usage events</h4>
              {state.events.length === 0 ? (
                <p className="mt-2 text-sm text-stone-600">No model usage recorded.</p>
              ) : (
                <div className="mt-2 overflow-x-auto rounded-lg border border-stone-200">
                  <table className="min-w-full text-left text-sm">
                    <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
                      <tr>
                        <th className="px-3 py-2 font-medium">Time</th>
                        <th className="px-3 py-2 font-medium">Agent</th>
                        <th className="px-3 py-2 font-medium">Model</th>
                        <th className="px-3 py-2 font-medium">Tokens</th>
                        <th className="px-3 py-2 font-medium">Cost</th>
                      </tr>
                    </thead>
                    <tbody>
                      {state.events.map((event) => (
                        <tr key={event.id} className="border-t border-stone-200">
                          <td className="px-3 py-2 text-stone-800">{event.createdAt}</td>
                          <td className="px-3 py-2 text-stone-800">{event.agentId ?? "Unattributed"}</td>
                          <td className="px-3 py-2 text-stone-800">{event.model}</td>
                          <td className="px-3 py-2 text-stone-800">{event.totalTokens}</td>
                          <td className="px-3 py-2 text-stone-800">{formatEstimatedCost(event.estimatedCostUsd)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </>
      ) : null}
    </section>
  );
}

function UsageField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-stone-500">{label}</dt>
      <dd className="text-sm font-medium text-stone-900">{value}</dd>
    </div>
  );
}
