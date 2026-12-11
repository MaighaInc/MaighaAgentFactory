import { useCallback, useEffect, useState } from "react";
import {
  fetchTaskQueueCompletedResultView,
  formatTaskQueueCompletedResultFlag,
  formatTaskQueueCompletedResultLabel,
  formatTaskQueueCompletedResultStatus,
  formatTaskQueueCompletedResultValue,
  type TaskQueueCompletedResultView,
} from "./taskQueueCompletedResult";

export function TaskQueueCompletedResultPanel() {
  const [status, setStatus] = useState<TaskQueueCompletedResultView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setStatus(await fetchTaskQueueCompletedResultView());
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Latest completed workflow queue result could not be loaded.");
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
      setStatus(await fetchTaskQueueCompletedResultView());
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Latest completed workflow queue result could not be loaded.");
    }
  }

  return (
    <div className="mt-8 grid gap-6">
      <section aria-labelledby="task-queue-completed-result-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="task-queue-completed-result-heading" className="text-base font-semibold">
            Latest completed workflow queue result
          </h3>
          <button
            type="button"
            onClick={() => void handleRefresh()}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
          >
            Refresh latest completed workflow queue result
          </button>
        </div>
        <p className="mt-2 text-sm text-stone-600">
          The latest completed workflow queue result is the result from the most recently completed queue item.
        </p>
        {loading ? <p className="mt-3 text-sm text-stone-600">Loading latest completed workflow queue result…</p> : null}
        {error ? (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}
      </section>

      <section
        aria-labelledby="task-queue-completed-result-detail-heading"
        className="rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <h3 id="task-queue-completed-result-detail-heading" className="text-base font-semibold">
          Latest completed workflow queue result details
        </h3>
        {status ? (
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Has result</dt>
              <dd className="text-sm font-medium">{formatTaskQueueCompletedResultFlag(status.hasResult)}</dd>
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
              <dt className="text-xs uppercase tracking-wide text-stone-500">Completed result</dt>
              <dd className="text-sm font-medium">{formatTaskQueueCompletedResultValue(status.completedResult)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Completed status</dt>
              <dd className="text-sm font-medium">{formatTaskQueueCompletedResultStatus(status.completedStatus)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Completed error</dt>
              <dd className="text-sm font-medium">{formatTaskQueueCompletedResultLabel(status.completedError)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Completed queue item</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueCompletedResultLabel(status.completedQueueItemId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Completed workflow</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueCompletedResultLabel(status.completedWorkflowId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Completed task</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueCompletedResultLabel(status.completedTaskId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Completed project</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueCompletedResultLabel(status.completedProjectId)}</dd>
            </div>
          </dl>
        ) : null}
      </section>
    </div>
  );
}
