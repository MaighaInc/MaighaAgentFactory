import { useCallback, useEffect, useState } from "react";
import {
  fetchTaskQueueRunningItemView,
  formatTaskQueueRunningItemFlag,
  formatTaskQueueRunningItemLabel,
  formatTaskQueueRunningItemResult,
  formatTaskQueueRunningItemStatus,
  type TaskQueueRunningItemView,
} from "./taskQueueRunningItem";

export function TaskQueueRunningItemPanel() {
  const [status, setStatus] = useState<TaskQueueRunningItemView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setStatus(await fetchTaskQueueRunningItemView());
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Running workflow queue item could not be loaded.");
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
      setStatus(await fetchTaskQueueRunningItemView());
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Running workflow queue item could not be loaded.");
    }
  }

  return (
    <div className="mt-8 grid gap-6">
      <section aria-labelledby="task-queue-running-item-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="task-queue-running-item-heading" className="text-base font-semibold">
            Running workflow queue item
          </h3>
          <button
            type="button"
            onClick={() => void handleRefresh()}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
          >
            Refresh running workflow queue item
          </button>
        </div>
        <p className="mt-2 text-sm text-stone-600">
          The running workflow queue item is the queue item currently being processed.
        </p>
        {loading ? <p className="mt-3 text-sm text-stone-600">Loading running workflow queue item…</p> : null}
        {error ? (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}
      </section>

      <section
        aria-labelledby="task-queue-running-item-detail-heading"
        className="rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <h3 id="task-queue-running-item-detail-heading" className="text-base font-semibold">
          Running workflow queue item details
        </h3>
        {status ? (
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Has running</dt>
              <dd className="text-sm font-medium">{formatTaskQueueRunningItemFlag(status.hasRunning)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Reason</dt>
              <dd className="text-sm font-medium">{status.reason}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Running count</dt>
              <dd className="text-sm font-medium">{status.runningCount}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Queued count</dt>
              <dd className="text-sm font-medium">{status.queuedCount}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Running status</dt>
              <dd className="text-sm font-medium">{formatTaskQueueRunningItemStatus(status.runningStatus)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Running result</dt>
              <dd className="text-sm font-medium">{formatTaskQueueRunningItemResult(status.runningResult)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Running error</dt>
              <dd className="text-sm font-medium">{formatTaskQueueRunningItemLabel(status.runningError)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Running queue item</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueRunningItemLabel(status.runningQueueItemId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Running workflow</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueRunningItemLabel(status.runningWorkflowId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Running task</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueRunningItemLabel(status.runningTaskId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Running project</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueRunningItemLabel(status.runningProjectId)}</dd>
            </div>
          </dl>
        ) : null}
      </section>
    </div>
  );
}
