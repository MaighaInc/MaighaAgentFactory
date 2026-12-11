import { useCallback, useEffect, useState } from "react";
import {
  fetchTaskQueueProcessAllView,
  formatTaskQueueProcessAllCount,
  formatTaskQueueProcessAllFlag,
  formatTaskQueueProcessAllLabel,
  formatTaskQueueProcessAllResult,
  formatTaskQueueProcessAllStatus,
  processAllQueuedWorkflows,
  toTaskQueueProcessAllView,
  type TaskQueueProcessAllView,
} from "./taskQueueProcessAll";
import { fetchWorkflowQueue } from "./workflowQueue";

export function TaskQueueProcessAllPanel() {
  const [status, setStatus] = useState<TaskQueueProcessAllView | null>(null);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setStatus(await fetchTaskQueueProcessAllView());
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Queued workflow processing could not be loaded.");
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
      setStatus(await fetchTaskQueueProcessAllView());
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Queued workflow processing could not be loaded.");
    }
  }

  async function handleProcess(): Promise<void> {
    if (status?.canProcess !== true) {
      return;
    }
    setWorking(true);
    try {
      setError(null);
      const processed = await processAllQueuedWorkflows();
      setStatus(toTaskQueueProcessAllView(await fetchWorkflowQueue(), processed));
      const failed = processed.find((item) => item.status === "failed");
      if (failed) {
        setError(failed.error ?? "A queued workflow failed.");
      }
    } catch (processError: unknown) {
      const message = processError instanceof Error ? processError.message : "The queued workflows could not be processed.";
      try {
        setStatus(await fetchTaskQueueProcessAllView());
      } catch {
        setStatus(null);
      }
      setError(message);
    } finally {
      setWorking(false);
    }
  }

  return (
    <div className="mt-8 grid gap-6">
      <section aria-labelledby="task-queue-process-all-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="task-queue-process-all-heading" className="text-base font-semibold">
            All queued workflow processing
          </h3>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void handleRefresh()}
              className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
            >
              Refresh all queued workflow processing
            </button>
            <button
              type="button"
              onClick={() => void handleProcess()}
              disabled={status?.canProcess !== true || working}
              className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium disabled:opacity-50"
            >
              {working ? "Processing all queued workflows…" : "Process every queued workflow"}
            </button>
          </div>
        </div>
        <p className="mt-2 text-sm text-stone-600">
          Processing runs every queued workflow in submission order and records the last result.
        </p>
        {loading ? <p className="mt-3 text-sm text-stone-600">Loading queued workflows…</p> : null}
        {error ? (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}
      </section>

      <section
        aria-labelledby="task-queue-process-all-detail-heading"
        className="rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <h3 id="task-queue-process-all-detail-heading" className="text-base font-semibold">
          All queued workflow processing details
        </h3>
        {status ? (
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Can process</dt>
              <dd className="text-sm font-medium">{formatTaskQueueProcessAllFlag(status.canProcess)}</dd>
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
              <dd className="text-sm font-medium">{formatTaskQueueProcessAllStatus(status.nextStatus)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Next queue item</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueProcessAllLabel(status.nextQueueItemId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Next workflow</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueProcessAllLabel(status.nextWorkflowId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Next task</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueProcessAllLabel(status.nextTaskId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Processed count</dt>
              <dd className="text-sm font-medium">{formatTaskQueueProcessAllCount(status.processedCount)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Processed status</dt>
              <dd className="text-sm font-medium">{formatTaskQueueProcessAllStatus(status.processedStatus)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Processed result</dt>
              <dd className="text-sm font-medium">{formatTaskQueueProcessAllResult(status.processedResult)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Processed error</dt>
              <dd className="text-sm font-medium">{formatTaskQueueProcessAllLabel(status.processedError)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Processed queue item</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueProcessAllLabel(status.processedQueueItemId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Processed workflow</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueProcessAllLabel(status.processedWorkflowId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Processed task</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueProcessAllLabel(status.processedTaskId)}</dd>
            </div>
          </dl>
        ) : null}
      </section>
    </div>
  );
}
