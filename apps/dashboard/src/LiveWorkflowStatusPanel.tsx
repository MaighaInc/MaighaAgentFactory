import { useCallback, useEffect, useState } from "react";
import {
  LIVE_WORKFLOW_POLL_MS,
  fetchLiveWorkflowStatus,
  liveWorkflowSummary,
  type LiveWorkflowStatus,
} from "./liveWorkflowStatus";

export function LiveWorkflowStatusPanel() {
  const [status, setStatus] = useState<LiveWorkflowStatus | null>(null);
  const [checkedAt, setCheckedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadStatus = useCallback(async (quiet = false) => {
    if (!quiet) {
      setLoading(true);
    }
    try {
      setStatus(await fetchLiveWorkflowStatus());
      setCheckedAt(new Date().toISOString());
      setError(null);
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Live workflow status could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStatus();
    const timer = window.setInterval(() => {
      void loadStatus(true);
    }, LIVE_WORKFLOW_POLL_MS);
    return () => window.clearInterval(timer);
  }, [loadStatus]);

  return (
    <section aria-labelledby="live-workflow-status-heading" className="mt-6 rounded-lg border border-stone-200 bg-stone-50 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h3 id="live-workflow-status-heading" className="text-base font-semibold">
          Live workflow status
        </h3>
        <button
          type="button"
          onClick={() => void loadStatus()}
          className="w-fit rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium text-stone-800"
        >
          Refresh live status
        </button>
      </div>
      <p className="mt-2 text-sm text-stone-600">Running workflows update automatically.</p>
      {loading && !status ? <p className="mt-3 text-sm text-stone-600">Loading live workflow status…</p> : null}
      {error ? (
        <p role="alert" className="mt-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}
      {status ? (
        <div className="mt-3 grid gap-3">
          <p className="text-sm text-stone-600">{liveWorkflowSummary(status)}</p>
          <dl className="grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Running workflows</dt>
              <dd className="text-sm font-medium">{status.concurrency.running}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Available slots</dt>
              <dd className="text-sm font-medium">{status.concurrency.available}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Maximum concurrent workflows</dt>
              <dd className="text-sm font-medium">{status.concurrency.maxConcurrent}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Last checked</dt>
              <dd className="text-sm font-medium">{checkedAt ?? "Not checked"}</dd>
            </div>
          </dl>
          {status.runningWorkflows.length > 0 ? (
            <ul className="grid gap-2">
              {status.runningWorkflows.map((workflow) => (
                <li key={workflow.id} className="rounded-md border border-stone-300 bg-white px-3 py-2">
                  <p className="break-all text-sm font-medium">{workflow.id}</p>
                  <p className="text-xs text-stone-500">State: {workflow.state}</p>
                  <p className="text-xs text-stone-500">Updated: {workflow.updatedAt}</p>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
