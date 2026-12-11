import { useCallback, useEffect, useState } from "react";
import {
  fetchTaskQueueCompletedView,
  formatTaskQueueCompletedFlag,
  formatTaskQueueCompletedLabel,
  formatTaskQueueCompletedResult,
  formatTaskQueueCompletedStatus,
  type TaskQueueCompletedView,
} from "./taskQueueCompleted";

export function TaskQueueCompletedPanel() {
  const [status, setStatus] = useState<TaskQueueCompletedView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setStatus(await fetchTaskQueueCompletedView());
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Completed workflow queue status could not be loaded.");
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
      setStatus(await fetchTaskQueueCompletedView());
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Completed workflow queue status could not be loaded.");
    }
  }

  return (
    <div className="mt-8 grid gap-6">
      <section aria-labelledby="task-queue-completed-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="task-queue-completed-heading" className="text-base font-semibold">
            Completed workflow queue status
          </h3>
          <button
            type="button"
            onClick={() => void handleRefresh()}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
          >
            Refresh completed workflow queue status
          </button>
        </div>
        <p className="mt-2 text-sm text-stone-600">
          Completed workflow queue status reports whether any queued workflow has finished successfully.
        </p>
        {loading ? <p className="mt-3 text-sm text-stone-600">Loading completed workflow queue status…</p> : null}
        {error ? (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}
      </section>

      <section
        aria-labelledby="task-queue-completed-detail-heading"
        className="rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <h3 id="task-queue-completed-detail-heading" className="text-base font-semibold">
          Completed workflow queue status details
        </h3>
        {status ? (
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Completed</dt>
              <dd className="text-sm font-medium">{formatTaskQueueCompletedFlag(status.completed)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Reason</dt>
              <dd className="text-sm font-medium">{status.reason}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Completed count</dt>
              <dd className="text-sm font-medium">{status.completedCount}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Failed count</dt>
              <dd className="text-sm font-medium">{status.failedCount}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Queued count</dt>
              <dd className="text-sm font-medium">{status.queuedCount}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Completed status</dt>
              <dd className="text-sm font-medium">{formatTaskQueueCompletedStatus(status.completedStatus)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Completed result</dt>
              <dd className="text-sm font-medium">{formatTaskQueueCompletedResult(status.completedResult)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Completed queue item</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueCompletedLabel(status.completedQueueItemId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Completed workflow</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueCompletedLabel(status.completedWorkflowId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Completed task</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueCompletedLabel(status.completedTaskId)}</dd>
            </div>
          </dl>
        ) : null}
      </section>
    </div>
  );
}
