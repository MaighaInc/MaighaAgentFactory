import { useCallback, useEffect, useState } from "react";
import { fetchFactorySettings, type FactorySettings } from "./settings";

type SettingsState =
  | { kind: "loading" }
  | { kind: "ready"; settings: FactorySettings }
  | { kind: "error"; message: string };

function configuredLabel(configured: boolean): string {
  return configured ? "Configured" : "Not configured";
}

export function SettingsPanel() {
  const [state, setState] = useState<SettingsState>({ kind: "loading" });

  const loadSettings = useCallback(async (signal?: AbortSignal) => {
    setState({ kind: "loading" });
    try {
      const settings = await fetchFactorySettings(signal);
      if (signal?.aborted) {
        return;
      }
      setState({ kind: "ready", settings });
    } catch (error: unknown) {
      if (signal?.aborted) {
        return;
      }
      const message = error instanceof Error ? error.message : "Settings request failed.";
      setState({ kind: "error", message });
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadSettings(controller.signal);
    return () => controller.abort();
  }, [loadSettings]);

  return (
    <section aria-labelledby="factory-settings-heading" className="mt-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h3 id="factory-settings-heading" className="text-base font-semibold">
          Current configuration
        </h3>
        <button
          type="button"
          onClick={() => {
            void loadSettings();
          }}
          className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium text-stone-800"
        >
          Refresh settings
        </button>
      </div>

      <p className="mt-2 text-sm leading-6 text-stone-600">
        Values come from the running API configuration. Secrets are not displayed.
      </p>

      {state.kind === "loading" ? (
        <p className="mt-3 text-sm text-stone-600">Loading settings…</p>
      ) : null}

      {state.kind === "error" ? (
        <p role="alert" className="mt-3 text-sm text-red-700">
          Settings are unavailable. {state.message}
        </p>
      ) : null}

      {state.kind === "ready" ? (
        <div className="mt-4 grid gap-4">
          <SettingsGroup
            title="Model provider"
            rows={[
              ["Factory", state.settings.factoryName],
              ["Provider", state.settings.llm.provider],
              ["Model", state.settings.llm.model],
              ["Base URL", state.settings.llm.baseUrl ?? "Not used"],
              ["API key", configuredLabel(state.settings.llm.apiKeyConfigured)],
              ["Ready", state.settings.llm.ready ? "Yes" : "No"],
              ["Model timeout", `${state.settings.llm.timeoutMs} ms`],
              ["Input cost per million", String(state.settings.llm.inputCostPerMillion)],
              ["Output cost per million", String(state.settings.llm.outputCostPerMillion)],
            ]}
          />
          <SettingsGroup
            title="Execution limits"
            rows={[
              ["Workflow timeout", `${state.settings.execution.workflowTimeoutMs} ms`],
              ["Maximum concurrent workflows", String(state.settings.execution.maxConcurrentWorkflows)],
              ["Running workflows", String(state.settings.execution.runningWorkflows)],
              ["Available workflow slots", String(state.settings.execution.availableWorkflows)],
              ["Maximum workflow retries", String(state.settings.execution.maxWorkflowRetries)],
              ["Maximum repair cycles", String(state.settings.execution.maxRepairCycles)],
            ]}
          />
          <SettingsGroup
            title="GitHub, ports, and registry"
            rows={[
              ["GitHub owner", state.settings.github.owner],
              ["GitHub token", configuredLabel(state.settings.github.tokenConfigured)],
              ["API port", String(state.settings.ports.api)],
              ["Generated application port", String(state.settings.ports.generatedApp)],
              ["Staging port", String(state.settings.ports.staging)],
              ["Docker registry", state.settings.docker.registry ?? "Not configured"],
            ]}
          />
        </div>
      ) : null}
    </section>
  );
}

function SettingsGroup({ title, rows }: { title: string; rows: Array<[string, string]> }) {
  return (
    <section className="rounded-lg border border-stone-200 bg-stone-50 p-4">
      <h4 className="text-sm font-semibold text-stone-900">{title}</h4>
      <dl className="mt-3 grid gap-3 sm:grid-cols-2">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs uppercase tracking-wide text-stone-500">{label}</dt>
            <dd className="break-words text-sm font-medium text-stone-900">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
