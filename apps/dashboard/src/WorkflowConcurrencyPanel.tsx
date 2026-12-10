import { useCallback, useEffect, useState } from "react";
import {
  WORKFLOW_CONCURRENCY_POLL_MS,
  fetchWorkflowConcurrency,
  formatRunningCapacity,
  formatWorkflowCapacity,
  type WorkflowConcurrencyRecord,
} from "./workflowConcurrency";

export function WorkflowConcurrencyPanel() {
  const [status, setStatus] = useState<WorkflowConcurrencyRecord | null>(null);
  const [checkedAt, setCheckedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (quiet = false) => {
    if (!quiet) {
      setLoading(true);
    }
    try {
      setStatus(await fetchWorkflowConcurrency());
      setCheckedAt(new Date().toISOString());
      setError(null);
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Concurrent workflow capacity could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
    const timer = window.setInterval(() => {
      void load(true);
    }, WORKFLOW_CONCURRENCY_POLL_MS);
    return () => window.clearInterval(timer);
  }, [load]);

  return (
    <section aria-labelledby="workflow-concurrency-heading" className="mt-8 rounded-lg border border-stone-200 bg-stone-50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 id="workflow-concurrency-heading" className="text-base font-semibold">
          Concurrent workflow capacity
        </h3>
        <button
          type="button"
          onClick={() => void load()}
          className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
        >
          Refresh concurrent capacity
        </button>
      </div>
      <p className="mt-2 text-sm text-stone-600">
        Concurrent workflow execution is limited. Capacity shows the maximum, the running count, available slots, and workflows currently using capacity.
      </p>
      {loading && !status ? <p className="mt-3 text-sm text-stone-600">Loading concurrent workflow capacity…</p> : null}
      {error ? (
        <p role="alert" className="mt-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}
      {status ? (
        <div className="mt-3 grid gap-3">
          <p className="text-sm text-stone-600">{formatRunningCapacity(status)}</p>
          <dl className="grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Maximum concurrent workflows</dt>
              <dd className="text-sm font-medium">{status.maxConcurrent}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Running</dt>
              <dd className="text-sm font-medium">{status.running}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Available slots</dt>
              <dd className="text-sm font-medium">{status.available}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Capacity</dt>
              <dd className="text-sm font-medium">{formatWorkflowCapacity(status)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Last checked</dt>
              <dd className="text-sm font-medium">{checkedAt ?? "Not checked"}</dd>
            </div>
          </dl>
          {status.workflowIds.length > 0 ? (
            <ul className="grid gap-2">
              {status.workflowIds.map((workflowId) => (
                <li key={workflowId} className="break-all rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium">
                  {workflowId}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-stone-600">No workflows are using capacity.</p>
          )}
        </div>
      ) : null}
    </section>
  );
}
