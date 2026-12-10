import { useCallback, useEffect, useState } from "react";
import {
  fetchAgentResource,
  fetchAgentResources,
  formatAgentResourceStatus,
  type AgentResourceRecord,
} from "./agentResources";

export function AgentResourcesPanel() {
  const [agents, setAgents] = useState<AgentResourceRecord[]>([]);
  const [selected, setSelected] = useState<AgentResourceRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const loaded = await fetchAgentResources();
      setAgents(loaded);
      setSelected((current) => {
        if (!current) {
          return null;
        }
        return loaded.find((agent) => agent.agentId === current.agentId) ?? null;
      });
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Agent resource usage could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleSelect(agentId: string): Promise<void> {
    setError(null);
    try {
      setSelected(await fetchAgentResource(agentId));
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Agent resource usage could not be loaded.");
    }
  }

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <section aria-labelledby="agent-resources-heading">
        <div className="flex items-center justify-between gap-3">
          <h3 id="agent-resources-heading" className="text-base font-semibold">
            Agent resource usage
          </h3>
          <button
            type="button"
            onClick={() => void load()}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
          >
            Refresh agent resources
          </button>
        </div>
        <p className="mt-2 text-sm text-stone-600">
          Each agent reports whether it is idle or busy, active allocations, and completed usage.
        </p>
        {loading ? <p className="mt-3 text-sm text-stone-600">Loading agent resources…</p> : null}
        {error ? (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}
        <ul className="mt-3 grid gap-2">
          {agents.map((agent) => (
            <li key={agent.agentId}>
              <button
                type="button"
                onClick={() => void handleSelect(agent.agentId)}
                className="w-full rounded-md border border-stone-300 bg-stone-50 px-3 py-2 text-left"
              >
                <span className="block text-sm font-medium">{agent.name}</span>
                <span className="block text-xs text-stone-500">
                  {formatAgentResourceStatus(agent.status)} · Active {agent.activeCount} · Completed {agent.completedCount}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="agent-resource-detail-heading"
        className="rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <h3 id="agent-resource-detail-heading" className="text-base font-semibold">
          Agent resource details
        </h3>
        {!selected ? (
          <p className="mt-3 text-sm text-stone-600">Select an agent to view its resource usage.</p>
        ) : (
          <>
            <dl className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-xs uppercase tracking-wide text-stone-500">Agent</dt>
                <dd className="text-sm font-medium">{selected.name}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-stone-500">Status</dt>
                <dd className="text-sm font-medium">{formatAgentResourceStatus(selected.status)}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-stone-500">Active allocations</dt>
                <dd className="text-sm font-medium">{selected.activeCount}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-stone-500">Completed allocations</dt>
                <dd className="text-sm font-medium">{selected.completedCount}</dd>
              </div>
            </dl>
            {selected.allocations.length === 0 ? (
              <p className="mt-3 text-sm text-stone-600">No active allocation for {selected.name}.</p>
            ) : (
              <ul className="mt-3 grid gap-2">
                {selected.allocations.map((allocation) => (
                  <li key={allocation.id} className="rounded-md border border-stone-300 bg-white px-3 py-2">
                    <span className="block break-all text-sm font-medium">{allocation.projectId}</span>
                    <span className="block break-all text-xs text-stone-500">{allocation.taskId}</span>
                    <span className="block text-xs text-stone-500">{allocation.startedAt}</span>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </section>
    </div>
  );
}
