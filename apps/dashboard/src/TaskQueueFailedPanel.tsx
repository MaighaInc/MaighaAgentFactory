import { useCallback, useEffect, useState } from "react";
import {
  fetchTaskQueueFailedView,
  formatTaskQueueFailedFlag,
  formatTaskQueueFailedLabel,
  formatTaskQueueFailedResult,
  formatTaskQueueFailedStatus,
  type TaskQueueFailedView,
} from "./taskQueueFailed";

export function TaskQueueFailedPanel() {
  const [status, setStatus] = useState<TaskQueueFailedView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setStatus(await fetchTaskQueueFailedView());
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Failed workflow queue status could not be loaded.");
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
      setStatus(await fetchTaskQueueFailedView());
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Failed workflow queue status could not be loaded.");
    }
  }

  return (
    <div className="mt-8 grid gap-6">
      <section aria-labelledby="task-queue-failed-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="task-queue-failed-heading" className="text-base font-semibold">
            Failed workflow queue status
          </h3>
          <button
            type="button"
            onClick={() => void handleRefresh()}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
          >
            Refresh failed workflow queue status
          </button>
        </div>
        <p className="mt-2 text-sm text-stone-600">
          Failed workflow queue status reports whether any queued workflow has failed.
        </p>
        {loading ? <p className="mt-3 text-sm text-stone-600">Loading failed workflow queue status…</p> : null}
        {error ? (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}
      </section>

      <section
        aria-labelledby="task-queue-failed-detail-heading"
        className="rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <h3 id="task-queue-failed-detail-heading" className="text-base font-semibold">
          Failed workflow queue status details
        </h3>
        {status ? (
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Failed</dt>
              <dd className="text-sm font-medium">{formatTaskQueueFailedFlag(status.failed)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Reason</dt>
              <dd className="text-sm font-medium">{status.reason}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Failed count</dt>
              <dd className="text-sm font-medium">{status.failedCount}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Completed count</dt>
              <dd className="text-sm font-medium">{status.completedCount}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Queued count</dt>
              <dd className="text-sm font-medium">{status.queuedCount}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Failed status</dt>
              <dd className="text-sm font-medium">{formatTaskQueueFailedStatus(status.failedStatus)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Failed result</dt>
              <dd className="text-sm font-medium">{formatTaskQueueFailedResult(status.failedResult)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Failed error</dt>
              <dd className="text-sm font-medium">{formatTaskQueueFailedLabel(status.failedError)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Failed queue item</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueFailedLabel(status.failedQueueItemId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Failed workflow</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueFailedLabel(status.failedWorkflowId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Failed task</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueFailedLabel(status.failedTaskId)}</dd>
            </div>
          </dl>
        ) : null}
      </section>
    </div>
  );
}
