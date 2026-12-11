import { useCallback, useEffect, useState } from "react";
import {
  fetchTaskQueueItemByIdView,
  formatTaskQueueItemByIdFlag,
  formatTaskQueueItemByIdLabel,
  formatTaskQueueItemByIdResult,
  formatTaskQueueItemByIdStatus,
  normalizeQueueItemId,
  type TaskQueueItemByIdView,
} from "./taskQueueItemById";

export function TaskQueueItemByIdPanel() {
  const [queueItemId, setQueueItemId] = useState("");
  const [status, setStatus] = useState<TaskQueueItemByIdView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (id?: string) => {
    setLoading(true);
    setError(null);
    try {
      const next = await fetchTaskQueueItemByIdView(id);
      setStatus(next);
      if (next.queueItemId) {
        setQueueItemId(next.queueItemId);
      }
    } catch (loadError: unknown) {
      setStatus(null);
      setError(loadError instanceof Error ? loadError.message : "Workflow queue item could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleLoad(): Promise<void> {
    const normalized = normalizeQueueItemId(queueItemId);
    if (normalized === "") {
      setError("Enter a workflow queue item id before loading a workflow queue item.");
      return;
    }
    await load(normalized);
  }

  async function handleRefresh(): Promise<void> {
    const normalized = normalizeQueueItemId(queueItemId);
    try {
      setError(null);
      const next = await fetchTaskQueueItemByIdView(normalized === "" ? undefined : normalized);
      setStatus(next);
      if (next.queueItemId) {
        setQueueItemId(next.queueItemId);
      }
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Workflow queue item could not be loaded.");
    }
  }

  return (
    <div className="mt-8 grid gap-6">
      <section aria-labelledby="task-queue-item-by-id-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="task-queue-item-by-id-heading" className="text-base font-semibold">
            Workflow queue item by id
          </h3>
          <button
            type="button"
            onClick={() => void handleRefresh()}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
          >
            Refresh workflow queue item by id
          </button>
        </div>
        <p className="mt-2 text-sm text-stone-600">
          One workflow queue item is loaded by its queue item id.
        </p>
        <div className="mt-3 flex flex-wrap items-end gap-3">
          <label className="grid gap-1 text-sm">
            Queue item id
            <input
              value={queueItemId}
              onChange={(event) => setQueueItemId(event.target.value)}
              className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm"
            />
          </label>
          <button
            type="button"
            onClick={() => void handleLoad()}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
          >
            Load workflow queue item by id
          </button>
        </div>
        {loading ? <p className="mt-3 text-sm text-stone-600">Loading workflow queue item by id…</p> : null}
        {error ? (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}
      </section>

      <section
        aria-labelledby="task-queue-item-by-id-detail-heading"
        className="rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <h3 id="task-queue-item-by-id-detail-heading" className="text-base font-semibold">
          Workflow queue item by id details
        </h3>
        {status ? (
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Has item</dt>
              <dd className="text-sm font-medium">{formatTaskQueueItemByIdFlag(status.hasItem)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Reason</dt>
              <dd className="text-sm font-medium">{status.reason}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Requested id</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueItemByIdLabel(status.requestedId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Queue item</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueItemByIdLabel(status.queueItemId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Status</dt>
              <dd className="text-sm font-medium">{formatTaskQueueItemByIdStatus(status.status)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Result</dt>
              <dd className="text-sm font-medium">{formatTaskQueueItemByIdResult(status.resultStatus)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Error</dt>
              <dd className="text-sm font-medium">{formatTaskQueueItemByIdLabel(status.error)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Workflow</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueItemByIdLabel(status.workflowId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Task</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueItemByIdLabel(status.taskId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Project</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueItemByIdLabel(status.projectId)}</dd>
            </div>
          </dl>
        ) : null}
      </section>
    </div>
  );
}
