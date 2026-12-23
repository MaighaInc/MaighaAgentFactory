import { useCallback, useEffect, useMemo, useState } from "react";
import {
  buildManualRequest,
  emptyManualContext,
  formatManualBody,
  listManualActions,
  parseCustomBody,
  readableManualActions,
  sendManualRequest,
  type ManualMethod,
  type ManualRequestContext,
  type ManualResponse,
} from "./manualRequests";
import { fetchProjects, type ProjectRecord } from "./projects";
import { fetchTasks, taskStatuses, type TaskRecord } from "./tasks";
import { fetchTaskWorkflow } from "./workflows";

interface ManualResult {
  label: string;
  response: ManualResponse;
}

export function ManualRequestsPanel({ canRun = true }: { canRun?: boolean } = {}) {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [selectedProject, setSelectedProject] = useState<ProjectRecord | null>(null);
  const [tasks, setTasks] = useState<TaskRecord[]>([]);
  const [selectedTask, setSelectedTask] = useState<TaskRecord | null>(null);
  const [context, setContext] = useState<ManualRequestContext>(emptyManualContext());
  const [actionId, setActionId] = useState("health");
  const [customMethod, setCustomMethod] = useState<ManualMethod>("GET");
  const [customPath, setCustomPath] = useState("/api/health");
  const [customBody, setCustomBody] = useState("");
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<ManualResult[]>([]);

  const actions = useMemo(() => listManualActions(), []);
  const groups = useMemo(() => [...new Set(actions.map((action) => action.group))], [actions]);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setProjects(await fetchProjects());
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Projects could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

  function updateContext(patch: Partial<ManualRequestContext>): void {
    setContext((current) => ({ ...current, ...patch }));
  }

  async function handleSelectProject(project: ProjectRecord): Promise<void> {
    setError(null);
    setSelectedProject(project);
    setSelectedTask(null);
    updateContext({ projectId: project.id, taskId: "", workflowId: "" });
    try {
      setTasks(await fetchTasks(project.id));
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Tasks could not be loaded.");
    }
  }

  async function handleSelectTask(task: TaskRecord): Promise<void> {
    if (!selectedProject) {
      return;
    }
    setError(null);
    setSelectedTask(task);
    let workflowId = "";
    try {
      workflowId = (await fetchTaskWorkflow(selectedProject.id, task.id))?.id ?? "";
    } catch {
      workflowId = "";
    }
    updateContext({
      projectId: selectedProject.id,
      taskId: task.id,
      workflowId,
      taskTitle: task.title,
      taskDescription: task.description,
      taskStatus: task.status,
    });
  }

  async function runRequest(label: string, request: ReturnType<typeof buildManualRequest>): Promise<ManualResult> {
    const response = await sendManualRequest(request);
    return { label, response };
  }

  async function handleRunSelected(): Promise<void> {
    setRunning(true);
    setError(null);
    try {
      const action = actions.find((item) => item.id === actionId);
      const result = await runRequest(action?.label ?? actionId, buildManualRequest(actionId, context));
      setResults([result]);
      if (selectedProject) {
        setTasks(await fetchTasks(selectedProject.id));
      }
      if (selectedProject && selectedTask) {
        const workflow = await fetchTaskWorkflow(selectedProject.id, selectedTask.id);
        if (workflow) {
          updateContext({ workflowId: workflow.id });
        }
      }
      await loadProjects();
    } catch (runError: unknown) {
      setError(runError instanceof Error ? runError.message : "Manual request failed.");
    } finally {
      setRunning(false);
    }
  }

  async function handleRunReads(): Promise<void> {
    setRunning(true);
    setError(null);
    try {
      const next: ManualResult[] = [];
      for (const action of readableManualActions(context)) {
        next.push(await runRequest(action.label, buildManualRequest(action.id, context)));
      }
      setResults(next);
    } catch (runError: unknown) {
      setError(runError instanceof Error ? runError.message : "Manual read requests failed.");
    } finally {
      setRunning(false);
    }
  }

  async function handleCustom(): Promise<void> {
    setRunning(true);
    setError(null);
    try {
      const body = parseCustomBody(customBody);
      const result = await runRequest(`${customMethod} ${customPath}`, {
        method: customMethod,
        path: customPath,
        body,
      });
      setResults([result]);
    } catch (runError: unknown) {
      setError(runError instanceof Error ? runError.message : "Custom manual request failed.");
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="mt-4 grid gap-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section aria-labelledby="manual-projects-heading">
          <div className="flex items-center justify-between gap-3">
            <h3 id="manual-projects-heading" className="text-base font-semibold">
              Projects
            </h3>
            <button
              type="button"
              onClick={() => void loadProjects()}
              className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
            >
              Refresh projects
            </button>
          </div>
          {loading ? <p className="mt-3 text-sm text-stone-600">Loading projects…</p> : null}
          <ul className="mt-3 grid gap-2">
            {projects.map((project) => (
              <li key={project.id}>
                <button
                  type="button"
                  onClick={() => void handleSelectProject(project)}
                  className="w-full rounded-md border border-stone-300 bg-stone-50 px-3 py-2 text-left"
                >
                  <span className="block text-sm font-medium">{project.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="manual-tasks-heading">
          <h3 id="manual-tasks-heading" className="text-base font-semibold">
            Development tasks
          </h3>
          {selectedProject ? (
            tasks.length === 0 ? (
              <p className="mt-3 text-sm text-stone-600">No tasks yet for this project.</p>
            ) : (
              <ul className="mt-3 grid gap-2">
                {tasks.map((task) => (
                  <li key={task.id}>
                    <button
                      type="button"
                      onClick={() => void handleSelectTask(task)}
                      className="w-full rounded-md border border-stone-300 bg-stone-50 px-3 py-2 text-left"
                    >
                      <span className="block text-sm font-medium">{task.title}</span>
                      <span className="block text-xs text-stone-500">{task.status}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )
          ) : (
            <p className="mt-3 text-sm text-stone-600">Select a project to use its tasks.</p>
          )}
        </section>
      </div>

      <section aria-labelledby="manual-context-heading" className="rounded-lg border border-stone-200 bg-stone-50 p-4">
        <h3 id="manual-context-heading" className="text-base font-semibold">
          Request details
        </h3>
        <p className="mt-2 text-sm text-stone-600">
          {selectedProject ? `Project ${selectedProject.name}` : "No project selected"}
          {selectedTask ? ` · Task ${selectedTask.title}` : ""}
          {context.workflowId ? ` · Workflow ${context.workflowId}` : ""}
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-sm">
            Project name
            <input
              value={context.projectName}
              onChange={(event) => updateContext({ projectName: event.target.value })}
              className="rounded-md border border-stone-300 bg-white px-3 py-2"
            />
          </label>
          <label className="grid gap-1 text-sm">
            Project description
            <input
              value={context.projectDescription}
              onChange={(event) => updateContext({ projectDescription: event.target.value })}
              className="rounded-md border border-stone-300 bg-white px-3 py-2"
            />
          </label>
          <label className="grid gap-1 text-sm">
            Task title
            <input
              value={context.taskTitle}
              onChange={(event) => updateContext({ taskTitle: event.target.value })}
              className="rounded-md border border-stone-300 bg-white px-3 py-2"
            />
          </label>
          <label className="grid gap-1 text-sm">
            Task description
            <input
              value={context.taskDescription}
              onChange={(event) => updateContext({ taskDescription: event.target.value })}
              className="rounded-md border border-stone-300 bg-white px-3 py-2"
            />
          </label>
          <label className="grid gap-1 text-sm">
            Task status
            <select
              value={context.taskStatus}
              onChange={(event) => updateContext({ taskStatus: event.target.value })}
              className="rounded-md border border-stone-300 bg-white px-3 py-2"
            >
              {taskStatuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm">
            Workflow id
            <input
              value={context.workflowId}
              onChange={(event) => updateContext({ workflowId: event.target.value })}
              className="rounded-md border border-stone-300 bg-white px-3 py-2"
            />
          </label>
          <label className="grid gap-1 text-sm sm:col-span-2">
            Requirement
            <textarea
              value={context.requirement}
              onChange={(event) => updateContext({ requirement: event.target.value })}
              className="min-h-20 rounded-md border border-stone-300 bg-white px-3 py-2"
            />
          </label>
          <label className="grid gap-1 text-sm">
            GitHub owner
            <input
              value={context.githubOwner}
              onChange={(event) => updateContext({ githubOwner: event.target.value })}
              className="rounded-md border border-stone-300 bg-white px-3 py-2"
            />
          </label>
          <label className="grid gap-1 text-sm">
            GitHub repository
            <input
              value={context.githubName}
              onChange={(event) => updateContext({ githubName: event.target.value })}
              className="rounded-md border border-stone-300 bg-white px-3 py-2"
            />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={context.githubPrivate}
              onChange={(event) => updateContext({ githubPrivate: event.target.checked })}
            />
            Create private repository
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={context.queueAll}
              onChange={(event) => updateContext({ queueAll: event.target.checked })}
            />
            Process every queued workflow
          </label>
          <label className="grid gap-1 text-sm">
            Advance state
            <input
              value={context.advanceState}
              onChange={(event) => updateContext({ advanceState: event.target.value })}
              className="rounded-md border border-stone-300 bg-white px-3 py-2"
            />
          </label>
          <label className="grid gap-1 text-sm sm:col-span-2">
            Model prompt
            <textarea
              value={context.prompt}
              onChange={(event) => updateContext({ prompt: event.target.value })}
              className="min-h-20 rounded-md border border-stone-300 bg-white px-3 py-2"
            />
          </label>
        </div>
      </section>

      <section aria-labelledby="manual-action-heading" className="rounded-lg border border-stone-200 bg-stone-50 p-4">
        <h3 id="manual-action-heading" className="text-base font-semibold">
          Manual request
        </h3>
        <label className="mt-3 grid gap-1 text-sm">
          Action
          <select
            value={actionId}
            onChange={(event) => setActionId(event.target.value)}
            className="rounded-md border border-stone-300 bg-white px-3 py-2"
          >
            {groups.map((group) => (
              <optgroup key={group} label={group}>
                {actions
                  .filter((action) => action.group === group)
                  .map((action) => (
                    <option key={action.id} value={action.id}>
                      {action.method} {action.label}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </label>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void handleRunSelected()}
            disabled={running || !canRun}
            className="rounded-md bg-stone-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {running ? "Running manual request…" : "Run manual request"}
          </button>
          <button
            type="button"
            onClick={() => void handleRunReads()}
            disabled={running || !canRun}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium disabled:opacity-50"
          >
            Run all read requests
          </button>
        </div>
      </section>

      <section aria-labelledby="manual-custom-heading" className="rounded-lg border border-stone-200 bg-stone-50 p-4">
        <h3 id="manual-custom-heading" className="text-base font-semibold">
          Custom manual request
        </h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-[8rem_minmax(0,1fr)]">
          <label className="grid gap-1 text-sm">
            Method
            <select
              value={customMethod}
              onChange={(event) => setCustomMethod(event.target.value as ManualMethod)}
              className="rounded-md border border-stone-300 bg-white px-3 py-2"
            >
              <option value="GET">GET</option>
              <option value="POST">POST</option>
              <option value="PATCH">PATCH</option>
            </select>
          </label>
          <label className="grid gap-1 text-sm">
            Path
            <input
              value={customPath}
              onChange={(event) => setCustomPath(event.target.value)}
              className="rounded-md border border-stone-300 bg-white px-3 py-2"
            />
          </label>
          <label className="grid gap-1 text-sm sm:col-span-2">
            JSON body
            <textarea
              value={customBody}
              onChange={(event) => setCustomBody(event.target.value)}
              className="min-h-20 rounded-md border border-stone-300 bg-white px-3 py-2"
            />
          </label>
        </div>
        <button
          type="button"
          onClick={() => void handleCustom()}
          disabled={running || !canRun}
          className="mt-3 rounded-md bg-stone-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          Send custom request
        </button>
      </section>

      {!canRun ? (
        <p className="text-sm text-stone-600">Your role cannot send manual requests.</p>
      ) : null}

      {error ? (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <section aria-labelledby="manual-results-heading" className="rounded-lg border border-stone-200 bg-stone-50 p-4">
        <h3 id="manual-results-heading" className="text-base font-semibold">
          Manual request results
        </h3>
        {results.length === 0 ? (
          <p className="mt-3 text-sm text-stone-600">No manual request has been sent yet.</p>
        ) : (
          <ul className="mt-3 grid gap-3">
            {results.map((result, index) => (
              <li key={`${result.label}-${index}`} className="rounded-md border border-stone-300 bg-white p-3">
                <p className="text-sm font-medium">
                  {result.label} · HTTP {result.response.status} · {result.response.ok ? "Succeeded" : "Failed"}
                </p>
                <pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-words text-xs">
                  {formatManualBody(result.response.body)}
                </pre>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
