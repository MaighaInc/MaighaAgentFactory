import { useCallback, useEffect, useState } from "react";
import {
  fetchTaskQueueRunningItemsView,
  formatTaskQueueRunningItems,
  formatTaskQueueRunningItemsFlag,
  formatTaskQueueRunningItemsLabel,
  type TaskQueueRunningItemsView,
} from "./taskQueueRunningItems";

export function TaskQueueRunningItemsPanel() {
  const [status, setStatus] = useState<TaskQueueRunningItemsView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setStatus(await fetchTaskQueueRunningItemsView());
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Running workflow queue items could not be loaded.");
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
      setStatus(await fetchTaskQueueRunningItemsView());
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Running workflow queue items could not be loaded.");
    }
  }

  return (
    <div className="mt-8 grid gap-6">
      <section aria-labelledby="task-queue-running-items-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="task-queue-running-items-heading" className="text-base font-semibold">
            Running workflow queue items
          </h3>
          <button
            type="button"
            onClick={() => void handleRefresh()}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
          >
            Refresh running workflow queue items
          </button>
        </div>
        <p className="mt-2 text-sm text-stone-600">
          Running workflow queue items are listed in submission order.
        </p>
        {loading ? <p className="mt-3 text-sm text-stone-600">Loading running workflow queue items…</p> : null}
        {error ? (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}
      </section>

      <section
        aria-labelledby="task-queue-running-items-detail-heading"
        className="rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <h3 id="task-queue-running-items-detail-heading" className="text-base font-semibold">
          Running workflow queue items details
        </h3>
        {status ? (
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Has running</dt>
              <dd className="text-sm font-medium">{formatTaskQueueRunningItemsFlag(status.hasRunning)}</dd>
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
              <dt className="text-xs uppercase tracking-wide text-stone-500">Running count</dt>
              <dd className="text-sm font-medium">{status.runningCount}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">First running item</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueRunningItemsLabel(status.firstQueueItemId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Last running item</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueRunningItemsLabel(status.lastQueueItemId)}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs uppercase tracking-wide text-stone-500">Running items</dt>
              <dd className="whitespace-pre-wrap break-all text-sm font-medium">{formatTaskQueueRunningItems(status.items)}</dd>
            </div>
          </dl>
        ) : null}
      </section>
    </div>
  );
}
