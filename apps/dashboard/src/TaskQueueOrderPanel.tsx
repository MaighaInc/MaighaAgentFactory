import { useCallback, useEffect, useState } from "react";
import {
  fetchTaskQueueOrderView,
  formatTaskQueueOrderFlag,
  formatTaskQueueOrderItems,
  formatTaskQueueOrderLabel,
  type TaskQueueOrderView,
} from "./taskQueueOrder";

export function TaskQueueOrderPanel() {
  const [status, setStatus] = useState<TaskQueueOrderView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setStatus(await fetchTaskQueueOrderView());
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Workflow queue submission order could not be loaded.");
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
      setStatus(await fetchTaskQueueOrderView());
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Workflow queue submission order could not be loaded.");
    }
  }

  return (
    <div className="mt-8 grid gap-6">
      <section aria-labelledby="task-queue-order-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="task-queue-order-heading" className="text-base font-semibold">
            Workflow queue submission order
          </h3>
          <button
            type="button"
            onClick={() => void handleRefresh()}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
          >
            Refresh workflow queue submission order
          </button>
        </div>
        <p className="mt-2 text-sm text-stone-600">
          Workflow queue items are listed in the order they were submitted.
        </p>
        {loading ? <p className="mt-3 text-sm text-stone-600">Loading workflow queue submission order…</p> : null}
        {error ? (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}
      </section>

      <section
        aria-labelledby="task-queue-order-detail-heading"
        className="rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <h3 id="task-queue-order-detail-heading" className="text-base font-semibold">
          Workflow queue submission order details
        </h3>
        {status ? (
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Has items</dt>
              <dd className="text-sm font-medium">{formatTaskQueueOrderFlag(status.hasItems)}</dd>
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
              <dt className="text-xs uppercase tracking-wide text-stone-500">First queue item</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueOrderLabel(status.firstQueueItemId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Last queue item</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueOrderLabel(status.lastQueueItemId)}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs uppercase tracking-wide text-stone-500">Queue items</dt>
              <dd className="whitespace-pre-wrap break-all text-sm font-medium">{formatTaskQueueOrderItems(status.items)}</dd>
            </div>
          </dl>
        ) : null}
      </section>
    </div>
  );
}
