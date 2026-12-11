import { useCallback, useEffect, useState } from "react";
import {
  fetchTaskQueueFailedItemsView,
  formatTaskQueueFailedItems,
  formatTaskQueueFailedItemsFlag,
  formatTaskQueueFailedItemsLabel,
  type TaskQueueFailedItemsView,
} from "./taskQueueFailedItems";

export function TaskQueueFailedItemsPanel() {
  const [status, setStatus] = useState<TaskQueueFailedItemsView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setStatus(await fetchTaskQueueFailedItemsView());
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Failed workflow queue items could not be loaded.");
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
      setStatus(await fetchTaskQueueFailedItemsView());
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Failed workflow queue items could not be loaded.");
    }
  }

  return (
    <div className="mt-8 grid gap-6">
      <section aria-labelledby="task-queue-failed-items-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="task-queue-failed-items-heading" className="text-base font-semibold">
            Failed workflow queue items
          </h3>
          <button
            type="button"
            onClick={() => void handleRefresh()}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
          >
            Refresh failed workflow queue items
          </button>
        </div>
        <p className="mt-2 text-sm text-stone-600">
          Failed workflow queue items are listed in submission order.
        </p>
        {loading ? <p className="mt-3 text-sm text-stone-600">Loading failed workflow queue items…</p> : null}
        {error ? (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}
      </section>

      <section
        aria-labelledby="task-queue-failed-items-detail-heading"
        className="rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <h3 id="task-queue-failed-items-detail-heading" className="text-base font-semibold">
          Failed workflow queue items details
        </h3>
        {status ? (
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Has failed</dt>
              <dd className="text-sm font-medium">{formatTaskQueueFailedItemsFlag(status.hasFailed)}</dd>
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
              <dt className="text-xs uppercase tracking-wide text-stone-500">Failed count</dt>
              <dd className="text-sm font-medium">{status.failedCount}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">First failed item</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueFailedItemsLabel(status.firstQueueItemId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Last failed item</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueFailedItemsLabel(status.lastQueueItemId)}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs uppercase tracking-wide text-stone-500">Failed items</dt>
              <dd className="whitespace-pre-wrap break-all text-sm font-medium">{formatTaskQueueFailedItems(status.items)}</dd>
            </div>
          </dl>
        ) : null}
      </section>
    </div>
  );
}
