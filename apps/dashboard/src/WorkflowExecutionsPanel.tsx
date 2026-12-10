import { useCallback, useEffect, useState } from "react";
import {
  WORKFLOW_EXECUTIONS_POLL_MS,
  fetchWorkflowExecutions,
  formatRunningExecutionCount,
  type WorkflowExecutionRecord,
} from "./workflowExecutions";

export function WorkflowExecutionsPanel() {
  const [executions, setExecutions] = useState<WorkflowExecutionRecord[]>([]);
  const [selected, setSelected] = useState<WorkflowExecutionRecord | null>(null);
  const [checkedAt, setCheckedAt] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (quiet = false) => {
    if (!quiet) {
      setLoading(true);
    }
    try {
      const next = await fetchWorkflowExecutions();
      setExecutions(next);
      setSelected((current) => {
        if (!current) {
          return null;
        }
        return next.find((item) => item.workflowId === current.workflowId) ?? current;
      });
      setCheckedAt(new Date().toISOString());
      setLoaded(true);
      setError(null);
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Running workflow executions could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
    const timer = window.setInterval(() => {
      void load(true);
    }, WORKFLOW_EXECUTIONS_POLL_MS);
    return () => window.clearInterval(timer);
  }, [load]);

  return (
    <div className="mt-8 grid gap-6">
      <section aria-labelledby="workflow-executions-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="workflow-executions-heading" className="text-base font-semibold">
            Running workflow executions
          </h3>
          <button
            type="button"
            onClick={() => void load()}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
          >
            Refresh running executions
          </button>
        </div>
        <p className="mt-2 text-sm text-stone-600">
          Running executions lists workflows that are executing now, including the current state, project, and task.
        </p>
        {loading && !loaded ? <p className="mt-3 text-sm text-stone-600">Loading running workflow executions…</p> : null}
        {error ? (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}
        {loaded ? <p className="mt-3 text-sm text-stone-600">{formatRunningExecutionCount(executions.length)}</p> : null}
        {checkedAt ? <p className="mt-1 text-sm text-stone-600">Last checked {checkedAt}</p> : null}
        {loaded && executions.length > 0 ? (
          <ul className="mt-3 grid gap-2">
            {executions.map((execution) => (
              <li key={execution.workflowId}>
                <button
                  type="button"
                  onClick={() => setSelected(execution)}
                  className="w-full rounded-md border border-stone-300 bg-stone-50 px-3 py-2 text-left"
                >
                  <span className="block break-all text-sm font-medium">{execution.workflowId}</span>
                  <span className="block text-xs text-stone-500">
                    {execution.state} · Running
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      <section
        aria-labelledby="workflow-executions-detail-heading"
        className="rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <h3 id="workflow-executions-detail-heading" className="text-base font-semibold">
          Running execution details
        </h3>
        {!selected ? (
          <p className="mt-3 text-sm text-stone-600">Select a running workflow execution to view its details.</p>
        ) : (
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">State</dt>
              <dd className="text-sm font-medium">{selected.state}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Status</dt>
              <dd className="text-sm font-medium">
                {executions.some((item) => item.workflowId === selected.workflowId) ? "Running" : "Finished"}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Project</dt>
              <dd className="break-all text-sm font-medium">{selected.projectId}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Task</dt>
              <dd className="break-all text-sm font-medium">{selected.taskId}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs uppercase tracking-wide text-stone-500">Workflow</dt>
              <dd className="break-all text-sm font-medium">{selected.workflowId}</dd>
            </div>
          </dl>
        )}
      </section>
    </div>
  );
}
