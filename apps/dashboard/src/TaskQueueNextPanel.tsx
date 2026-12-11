import { useCallback, useEffect, useState } from "react";
import {
  fetchTaskQueueNextView,
  formatTaskQueueNextFlag,
  formatTaskQueueNextLabel,
  formatTaskQueueNextResult,
  formatTaskQueueNextStatus,
  type TaskQueueNextView,
} from "./taskQueueNext";

export function TaskQueueNextPanel() {
  const [status, setStatus] = useState<TaskQueueNextView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setStatus(await fetchTaskQueueNextView());
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Next queued workflow item could not be loaded.");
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
      setStatus(await fetchTaskQueueNextView());
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Next queued workflow item could not be loaded.");
    }
  }

  return (
    <div className="mt-8 grid gap-6">
      <section aria-labelledby="task-queue-next-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="task-queue-next-heading" className="text-base font-semibold">
            Next queued workflow item
          </h3>
          <button
            type="button"
            onClick={() => void handleRefresh()}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
          >
            Refresh next queued workflow item
          </button>
        </div>
        <p className="mt-2 text-sm text-stone-600">
          The next queued workflow item is the first queued item in submission order.
        </p>
        {loading ? <p className="mt-3 text-sm text-stone-600">Loading next queued workflow item…</p> : null}
        {error ? (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}
      </section>

      <section
        aria-labelledby="task-queue-next-detail-heading"
        className="rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <h3 id="task-queue-next-detail-heading" className="text-base font-semibold">
          Next queued workflow item details
        </h3>
        {status ? (
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Has next</dt>
              <dd className="text-sm font-medium">{formatTaskQueueNextFlag(status.hasNext)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Reason</dt>
              <dd className="text-sm font-medium">{status.reason}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Queued count</dt>
              <dd className="text-sm font-medium">{status.queuedCount}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Next status</dt>
              <dd className="text-sm font-medium">{formatTaskQueueNextStatus(status.nextStatus)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Next result</dt>
              <dd className="text-sm font-medium">{formatTaskQueueNextResult(status.nextResult)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Next error</dt>
              <dd className="text-sm font-medium">{formatTaskQueueNextLabel(status.nextError)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Next queue item</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueNextLabel(status.nextQueueItemId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Next workflow</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueNextLabel(status.nextWorkflowId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Next task</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueNextLabel(status.nextTaskId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Next project</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueNextLabel(status.nextProjectId)}</dd>
            </div>
          </dl>
        ) : null}
      </section>
    </div>
  );
}
