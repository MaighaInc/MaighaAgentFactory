import { useCallback, useEffect, useState } from "react";
import {
  fetchTaskQueueCompletedItemsView,
  formatTaskQueueCompletedItems,
  formatTaskQueueCompletedItemsFlag,
  formatTaskQueueCompletedItemsLabel,
  type TaskQueueCompletedItemsView,
} from "./taskQueueCompletedItems";

export function TaskQueueCompletedItemsPanel() {
  const [status, setStatus] = useState<TaskQueueCompletedItemsView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setStatus(await fetchTaskQueueCompletedItemsView());
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Completed workflow queue items could not be loaded.");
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
      setStatus(await fetchTaskQueueCompletedItemsView());
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Completed workflow queue items could not be loaded.");
    }
  }

  return (
    <div className="mt-8 grid gap-6">
      <section aria-labelledby="task-queue-completed-items-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="task-queue-completed-items-heading" className="text-base font-semibold">
            Completed workflow queue items
          </h3>
          <button
            type="button"
            onClick={() => void handleRefresh()}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
          >
            Refresh completed workflow queue items
          </button>
        </div>
        <p className="mt-2 text-sm text-stone-600">
          Completed workflow queue items are listed in submission order.
        </p>
        {loading ? <p className="mt-3 text-sm text-stone-600">Loading completed workflow queue items…</p> : null}
        {error ? (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}
      </section>

      <section
        aria-labelledby="task-queue-completed-items-detail-heading"
        className="rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <h3 id="task-queue-completed-items-detail-heading" className="text-base font-semibold">
          Completed workflow queue items details
        </h3>
        {status ? (
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Has completed</dt>
              <dd className="text-sm font-medium">{formatTaskQueueCompletedItemsFlag(status.hasCompleted)}</dd>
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
              <dt className="text-xs uppercase tracking-wide text-stone-500">Completed count</dt>
              <dd className="text-sm font-medium">{status.completedCount}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">First completed item</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueCompletedItemsLabel(status.firstQueueItemId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Last completed item</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueCompletedItemsLabel(status.lastQueueItemId)}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs uppercase tracking-wide text-stone-500">Completed items</dt>
              <dd className="whitespace-pre-wrap break-all text-sm font-medium">{formatTaskQueueCompletedItems(status.items)}</dd>
            </div>
          </dl>
        ) : null}
      </section>
    </div>
  );
}
