import { useCallback, useEffect, useState } from "react";
import {
  fetchAgent,
  fetchAgents,
  fetchTaskAgentRuns,
  latestAgentStatus,
  type AgentRunSummary,
  type RegisteredAgent,
} from "./agents";
import { PerformancePanel } from "./PerformancePanel";
import { fetchProjects, type ProjectRecord } from "./projects";
import { fetchTasks, type TaskRecord } from "./tasks";

export function AgentsPanel() {
  const [agents, setAgents] = useState<RegisteredAgent[]>([]);
  const [selectedAgent, setSelectedAgent] = useState<RegisteredAgent | null>(null);
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [selectedProject, setSelectedProject] = useState<ProjectRecord | null>(null);
  const [tasks, setTasks] = useState<TaskRecord[]>([]);
  const [selectedTask, setSelectedTask] = useState<TaskRecord | null>(null);
  const [runs, setRuns] = useState<AgentRunSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAgents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [loadedAgents, loadedProjects] = await Promise.all([fetchAgents(), fetchProjects()]);
      setAgents(loadedAgents);
      setProjects(loadedProjects);
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Agents could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAgents();
  }, [loadAgents]);

  async function handleSelectAgent(id: string): Promise<void> {
    setError(null);
    try {
      setSelectedAgent(await fetchAgent(id));
    } catch (detailError: unknown) {
      setError(detailError instanceof Error ? detailError.message : "Agent details could not be loaded.");
    }
  }

  async function handleSelectProject(project: ProjectRecord): Promise<void> {
    setError(null);
    setSelectedProject(project);
    setSelectedTask(null);
    setRuns([]);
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
    try {
      setRuns(await fetchTaskAgentRuns(selectedProject.id, task.id));
    } catch (loadError: unknown) {
      setRuns([]);
      setError(loadError instanceof Error ? loadError.message : "Agent status could not be loaded.");
    }
  }

  return (
    <>
    <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <section aria-labelledby="agent-list-heading">
        <div className="flex items-center justify-between gap-3">
          <h3 id="agent-list-heading" className="text-base font-semibold">
            Registered agents
          </h3>
          <button
            type="button"
            onClick={() => void loadAgents()}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
          >
            Refresh agents
          </button>
        </div>
        {loading ? <p className="mt-3 text-sm text-stone-600">Loading agents…</p> : null}
        {error ? (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}
        <ul className="mt-3 grid gap-2">
          {agents.map((agent) => (
            <li key={agent.id}>
              <button
                type="button"
                onClick={() => void handleSelectAgent(agent.id)}
                className="w-full rounded-md border border-stone-300 bg-stone-50 px-3 py-2 text-left"
              >
                <span className="block text-sm font-medium">{agent.name}</span>
                <span className="block text-xs text-stone-500">{agent.stage}</span>
                <span className="mt-1 block text-xs font-medium uppercase tracking-wide text-stone-600">
                  Status: {selectedTask ? latestAgentStatus(runs, agent.id) : "ready"}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="agent-detail-heading" className="rounded-lg border border-stone-200 bg-stone-50 p-4">
        <h3 id="agent-detail-heading" className="text-base font-semibold">
          Agent details
        </h3>
        {selectedAgent ? (
          <dl className="mt-3 grid gap-3">
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Name</dt>
              <dd className="text-sm font-medium">{selectedAgent.name}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Stage</dt>
              <dd className="text-sm font-medium">{selectedAgent.stage}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Responsibility</dt>
              <dd className="text-sm font-medium">{selectedAgent.responsibility}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">Status</dt>
              <dd className="text-sm font-medium">
                {selectedTask ? latestAgentStatus(runs, selectedAgent.id) : "ready"}
              </dd>
            </div>
          </dl>
        ) : (
          <p className="mt-3 text-sm text-stone-600">Select an agent to view its status.</p>
        )}
      </section>

      <section aria-labelledby="agent-task-heading" className="lg:col-span-2 rounded-lg border border-stone-200 bg-stone-50 p-4">
        <h3 id="agent-task-heading" className="text-base font-semibold">
          Task agent status
        </h3>
        <div className="mt-3 grid gap-4 lg:grid-cols-2">
          <div>
            <p className="text-sm font-medium">Projects</p>
            {projects.length === 0 ? (
              <p className="mt-2 text-sm text-stone-600">No projects yet.</p>
            ) : (
              <ul className="mt-2 grid gap-2">
                {projects.map((project) => (
                  <li key={project.id}>
                    <button
                      type="button"
                      onClick={() => void handleSelectProject(project)}
                      className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-left text-sm font-medium"
                    >
                      {project.name}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <p className="text-sm font-medium">Development tasks</p>
            {selectedProject ? (
              tasks.length === 0 ? (
                <p className="mt-2 text-sm text-stone-600">No tasks yet for this project.</p>
              ) : (
                <ul className="mt-2 grid gap-2">
                  {tasks.map((task) => (
                    <li key={task.id}>
                      <button
                        type="button"
                        onClick={() => void handleSelectTask(task)}
                        className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-left text-sm font-medium"
                      >
                        {task.title}
                      </button>
                    </li>
                  ))}
                </ul>
              )
            ) : (
              <p className="mt-2 text-sm text-stone-600">Select a project to view task agent status.</p>
            )}
          </div>
        </div>
        {selectedTask ? (
          <p className="mt-3 text-sm text-stone-600">
            Showing the latest agent run status for {selectedTask.title}.
          </p>
        ) : null}
      </section>
    </div>
    <PerformancePanel projectId={selectedProject?.id ?? null} taskId={selectedTask?.id ?? null} />
    </>
  );
}
