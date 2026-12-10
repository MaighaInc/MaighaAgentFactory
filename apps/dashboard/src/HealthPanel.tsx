import { useCallback, useEffect, useState } from "react";
import { fetchHealth, type HealthResponse } from "./health";

type HealthState =
  | { kind: "loading" }
  | { kind: "ready"; health: HealthResponse }
  | { kind: "error"; message: string };

export function HealthPanel() {
  const [state, setState] = useState<HealthState>({ kind: "loading" });

  const loadHealth = useCallback(async (signal?: AbortSignal) => {
    setState({ kind: "loading" });
    try {
      const health = await fetchHealth(signal);
      if (signal?.aborted) {
        return;
      }
      setState({ kind: "ready", health });
    } catch (error: unknown) {
      if (signal?.aborted) {
        return;
      }
      const message = error instanceof Error ? error.message : "Health request failed.";
      setState({ kind: "error", message });
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadHealth(controller.signal);
    return () => controller.abort();
  }, [loadHealth]);

  return (
    <section aria-labelledby="backend-health-heading" className="mt-6 rounded-lg border border-stone-200 bg-stone-50 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h3 id="backend-health-heading" className="text-base font-semibold">
          Backend health
        </h3>
        <button
          type="button"
          onClick={() => {
            void loadHealth();
          }}
          className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium text-stone-800"
        >
          Refresh health
        </button>
      </div>

      {state.kind === "loading" ? (
        <p className="mt-3 text-sm text-stone-600">Checking backend health…</p>
      ) : null}

      {state.kind === "error" ? (
        <p role="alert" className="mt-3 text-sm text-red-700">
          Backend health is unavailable. {state.message}
        </p>
      ) : null}

      {state.kind === "ready" ? (
        <dl className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <dt className="text-xs uppercase tracking-wide text-stone-500">Status</dt>
            <dd className="text-sm font-medium text-stone-900">{state.health.status}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-stone-500">Service</dt>
            <dd className="text-sm font-medium text-stone-900">{state.health.service}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-stone-500">Factory</dt>
            <dd className="text-sm font-medium text-stone-900">{state.health.factoryName}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-stone-500">Checked at</dt>
            <dd className="text-sm font-medium text-stone-900">{state.health.time}</dd>
          </div>
        </dl>
      ) : null}
    </section>
  );
}
