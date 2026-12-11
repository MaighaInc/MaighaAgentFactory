import { useCallback, useEffect, useState } from "react";
import {
  fetchTaskQueueProcessView,
  formatTaskQueueProcessFlag,
  formatTaskQueueProcessLabel,
  formatTaskQueueProcessResult,
  formatTaskQueueProcessStatus,
  processNextQueuedWorkflow,
  toTaskQueueProcessView,
  type TaskQueueProcessView,
} from "./taskQueueProcess";
import { fetchWorkflowQueue } from "./workflowQueue";

export function TaskQueueProcessPanel() {
  const [status, setStatus] = useState<TaskQueueProcessView | null>(null);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setStatus(await fetchTaskQueueProcessView());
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
      setStatus(await fetchTaskQueueProcessView());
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
      const processed = await processNextQueuedWorkflow();
      setStatus(toTaskQueueProcessView(await fetchWorkflowQueue(), processed));
      if (processed?.status === "failed") {
        setError(processed.error ?? "The next queued workflow failed.");
      }
    } catch (processError: unknown) {
      const message = processError instanceof Error ? processError.message : "The next queued workflow could not be processed.";
      try {
        setStatus(await fetchTaskQueueProcessView());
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
      <section aria-labelledby="task-queue-process-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="task-queue-process-heading" className="text-base font-semibold">
            Next queued workflow processing
          </h3>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void handleRefresh()}
              className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
            >
              Refresh next queued workflow processing
            </button>
            <button
              type="button"
              onClick={() => void handleProcess()}
              disabled={status?.canProcess !== true || working}
              className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium disabled:opacity-50"
            >
              {working ? "Processing next queued workflow…" : "Process next queued workflow"}
            </button>
          </div>
        </div>
        <p className="mt-2 text-sm text-stone-600">
          Processing runs the next queued workflow in submission order and records the result.
        </p>
        {loading ? <p className="mt-3 text-sm text-stone-600">Loading queued workflows…</p> : null}
        {error ? (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}
      </section>

      <section
        aria-labelledby="task-queue-process-detail-heading"
        className="rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <h3 id="task-queue-process-detail-heading" className="text-base font-semibold">
          Next queued workflow processing details
        </h3>
        {status ? (
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Can process</dt>
              <dd className="text-sm font-medium">{formatTaskQueueProcessFlag(status.canProcess)}</dd>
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
              <dd className="text-sm font-medium">{formatTaskQueueProcessStatus(status.nextStatus)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Next queue item</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueProcessLabel(status.nextQueueItemId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Next workflow</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueProcessLabel(status.nextWorkflowId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Next task</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueProcessLabel(status.nextTaskId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Processed status</dt>
              <dd className="text-sm font-medium">{formatTaskQueueProcessStatus(status.processedStatus)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Processed result</dt>
              <dd className="text-sm font-medium">{formatTaskQueueProcessResult(status.processedResult)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Processed error</dt>
              <dd className="text-sm font-medium">{formatTaskQueueProcessLabel(status.processedError)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Processed queue item</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueProcessLabel(status.processedQueueItemId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Processed workflow</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueProcessLabel(status.processedWorkflowId)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Processed task</dt>
              <dd className="break-all text-sm font-medium">{formatTaskQueueProcessLabel(status.processedTaskId)}</dd>
            </div>
          </dl>
        ) : null}
      </section>
    </div>
  );
}
