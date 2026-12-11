import { useCallback, useEffect, useState } from "react";
import {
  fetchTaskQueueFailedErrorView,
  formatTaskQueueFailedErrorFlag,
  formatTaskQueueFailedErrorLabel,
  formatTaskQueueFailedErrorResult,
  formatTaskQueueFailedErrorStatus,
  type TaskQueueFailedErrorView,
} from "./taskQueueFailedError";

export function TaskQueueFailedErrorPanel() {
  const [status, setStatus] = useState<TaskQueueFailedErrorView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setStatus(await fetchTaskQueueFailedErrorView());
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Latest failed workflow queue error could not be loaded.");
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
      setStatus(await fetchTaskQueueFailedErrorView());
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Latest failed workflow queue error could not be loaded.");
    }
  }

  return (
    <div className="mt-8 grid gap-6">
      <section aria-labelledby="task-queue-failed-error-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="task-queue-failed-error-heading" className="text-base font-semibold">
            Latest failed workflow queue error
          </h3>
          <button
            type="button"
            onClick={() => void handleRefresh()}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
          >
            Refresh latest failed workflow queue error
          </button>
        </div>
        <p className="mt-2 text-sm text-stone-600">
          The latest failed workflow queue error is the error from the most recently failed queue item.
        </p>
        {loading ? <p className="mt-3 text-sm text-stone-600">Loading latest failed workflow queue error…</p> : null}
        {error ? (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}
      </section>

      <section
        aria-labelledby="task-queue-failed-error-detail-heading"
        className="rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <h3 id="task-queue-failed-error-detail-heading" className="text-base font-semibold">
          Latest failed workflow queue error details
        </h3>
        {status ? (
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Has error</dt>
              <dd className="text-sm font-medium">{formatTaskQueueFailedErrorFlag(status.hasError)}</dd>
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
              <dt className="text-xs uppercase tracking-wide text-stone-500">Failed error</dt>
              <dd className="text-sm font-medium">{formatTaskQueueFailedErrorLabel(status.failedError)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Failed status</dt>
              <dd className="text-sm font-medium">{formatTaskQueueFailedErrorStatus(status.failedStatus)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Failed result</dt>
              <dd className="text-sm font-medium">{formatTaskQueueFailedErrorResult(status.failedResult)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Failed queue item</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueFailedErrorLabel(status.failedQueueItemId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Failed workflow</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueFailedErrorLabel(status.failedWorkflowId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Failed task</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueFailedErrorLabel(status.failedTaskId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Failed project</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueFailedErrorLabel(status.failedProjectId)}</dd>
            </div>
          </dl>
        ) : null}
      </section>
    </div>
  );
}
