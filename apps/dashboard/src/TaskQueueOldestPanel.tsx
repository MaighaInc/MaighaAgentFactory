import { useCallback, useEffect, useState } from "react";
import {
  fetchTaskQueueOldestView,
  formatTaskQueueOldestFlag,
  formatTaskQueueOldestLabel,
  formatTaskQueueOldestResult,
  formatTaskQueueOldestStatus,
  type TaskQueueOldestView,
} from "./taskQueueOldest";

export function TaskQueueOldestPanel() {
  const [status, setStatus] = useState<TaskQueueOldestView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setStatus(await fetchTaskQueueOldestView());
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Oldest workflow queue item could not be loaded.");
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
      setStatus(await fetchTaskQueueOldestView());
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Oldest workflow queue item could not be loaded.");
    }
  }

  return (
    <div className="mt-8 grid gap-6">
      <section aria-labelledby="task-queue-oldest-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="task-queue-oldest-heading" className="text-base font-semibold">
            Oldest workflow queue item
          </h3>
          <button
            type="button"
            onClick={() => void handleRefresh()}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
          >
            Refresh oldest workflow queue item
          </button>
        </div>
        <p className="mt-2 text-sm text-stone-600">
          The oldest workflow queue item is the recorded item with the earliest creation time.
        </p>
        {loading ? <p className="mt-3 text-sm text-stone-600">Loading oldest workflow queue item…</p> : null}
        {error ? (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}
      </section>

      <section
        aria-labelledby="task-queue-oldest-detail-heading"
        className="rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <h3 id="task-queue-oldest-detail-heading" className="text-base font-semibold">
          Oldest workflow queue item details
        </h3>
        {status ? (
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Has item</dt>
              <dd className="text-sm font-medium">{formatTaskQueueOldestFlag(status.hasItem)}</dd>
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
              <dt className="text-xs uppercase tracking-wide text-stone-500">Oldest status</dt>
              <dd className="text-sm font-medium">{formatTaskQueueOldestStatus(status.oldestStatus)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Oldest result</dt>
              <dd className="text-sm font-medium">{formatTaskQueueOldestResult(status.oldestResult)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Oldest error</dt>
              <dd className="text-sm font-medium">{formatTaskQueueOldestLabel(status.oldestError)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Oldest queue item</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueOldestLabel(status.oldestQueueItemId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Oldest workflow</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueOldestLabel(status.oldestWorkflowId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Oldest task</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueOldestLabel(status.oldestTaskId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Oldest project</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueOldestLabel(status.oldestProjectId)}</dd>
            </div>
          </dl>
        ) : null}
      </section>
    </div>
  );
}
