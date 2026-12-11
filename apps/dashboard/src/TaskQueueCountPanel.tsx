import { useCallback, useEffect, useState } from "react";
import {
  fetchTaskQueueCountView,
  formatTaskQueueCountFlag,
  type TaskQueueCountView,
} from "./taskQueueCount";

export function TaskQueueCountPanel() {
  const [status, setStatus] = useState<TaskQueueCountView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setStatus(await fetchTaskQueueCountView());
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Workflow queue item count could not be loaded.");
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
      setStatus(await fetchTaskQueueCountView());
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Workflow queue item count could not be loaded.");
    }
  }

  return (
    <div className="mt-8 grid gap-6">
      <section aria-labelledby="task-queue-count-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="task-queue-count-heading" className="text-base font-semibold">
            Workflow queue item count
          </h3>
          <button
            type="button"
            onClick={() => void handleRefresh()}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
          >
            Refresh workflow queue item count
          </button>
        </div>
        <p className="mt-2 text-sm text-stone-600">
          The workflow queue item count includes queued, running, completed, and failed items.
        </p>
        {loading ? <p className="mt-3 text-sm text-stone-600">Loading workflow queue item count…</p> : null}
        {error ? (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}
      </section>

      <section
        aria-labelledby="task-queue-count-detail-heading"
        className="rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <h3 id="task-queue-count-detail-heading" className="text-base font-semibold">
          Workflow queue item count details
        </h3>
        {status ? (
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Has items</dt>
              <dd className="text-sm font-medium">{formatTaskQueueCountFlag(status.hasItems)}</dd>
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
              <dt className="text-xs uppercase tracking-wide text-stone-500">Queued count</dt>
              <dd className="text-sm font-medium">{status.queuedCount}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Running count</dt>
              <dd className="text-sm font-medium">{status.runningCount}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Completed count</dt>
              <dd className="text-sm font-medium">{status.completedCount}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Failed count</dt>
              <dd className="text-sm font-medium">{status.failedCount}</dd>
            </div>
          </dl>
        ) : null}
      </section>
    </div>
  );
}
