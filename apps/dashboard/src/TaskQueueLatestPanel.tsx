import { useCallback, useEffect, useState } from "react";
import {
  fetchTaskQueueLatestView,
  formatTaskQueueLatestFlag,
  formatTaskQueueLatestLabel,
  formatTaskQueueLatestResult,
  formatTaskQueueLatestStatus,
  type TaskQueueLatestView,
} from "./taskQueueLatest";

export function TaskQueueLatestPanel() {
  const [status, setStatus] = useState<TaskQueueLatestView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setStatus(await fetchTaskQueueLatestView());
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Latest workflow queue item could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleRefresh(): Promise<void> {
    try {
      setError(null);
      setStatus(await fetchTaskQueueLatestView());
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Latest workflow queue item could not be loaded.");
    }
  }

  return (
    <div className="mt-8 grid gap-6">
      <section aria-labelledby="task-queue-latest-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="task-queue-latest-heading" className="text-base font-semibold">
            Latest workflow queue item
          </h3>
          <button
            type="button"
            onClick={() => void handleRefresh()}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
          >
            Refresh latest workflow queue item
          </button>
        </div>
        <p className="mt-2 text-sm text-stone-600">
          The latest workflow queue item is the recorded item with the most recent update.
        </p>
        {loading ? <p className="mt-3 text-sm text-stone-600">Loading latest workflow queue item…</p> : null}
        {error ? (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}
      </section>

      <section
        aria-labelledby="task-queue-latest-detail-heading"
        className="rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <h3 id="task-queue-latest-detail-heading" className="text-base font-semibold">
          Latest workflow queue item details
        </h3>
        {status ? (
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Has item</dt>
              <dd className="text-sm font-medium">{formatTaskQueueLatestFlag(status.hasItem)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Reason</dt>
              <dd className="text-sm font-medium">{status.reason}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Item count</dt>
              <dd className="text-sm font-medium">{status.itemCount}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Latest status</dt>
              <dd className="text-sm font-medium">{formatTaskQueueLatestStatus(status.latestStatus)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Latest result</dt>
              <dd className="text-sm font-medium">{formatTaskQueueLatestResult(status.latestResult)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Latest error</dt>
              <dd className="text-sm font-medium">{formatTaskQueueLatestLabel(status.latestError)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Latest queue item</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueLatestLabel(status.latestQueueItemId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Latest workflow</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueLatestLabel(status.latestWorkflowId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Latest task</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueLatestLabel(status.latestTaskId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Latest project</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueLatestLabel(status.latestProjectId)}</dd>
            </div>
          </dl>
        ) : null}
      </section>
    </div>
  );
}
