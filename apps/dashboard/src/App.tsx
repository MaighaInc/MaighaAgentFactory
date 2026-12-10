import { HealthPanel } from "./HealthPanel";

const navigation = [{ id: "dashboard", label: "Dashboard" }] as const;

export function App() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-stone-100 text-stone-900">
      <header className="border-b border-stone-300 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
              Maigha
            </p>
            <h1 className="text-xl font-semibold">AI Agent Factory</h1>
          </div>
          <p className="text-sm text-stone-600">Operations dashboard</p>
        </div>
      </header>

      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 sm:flex-row sm:gap-6 sm:px-6">
        <nav aria-label="Primary" className="w-full shrink-0 sm:w-48">
          <ul className="rounded-lg border border-stone-300 bg-white p-2">
            {navigation.map((item) => (
              <li key={item.id}>
                <a
                  href="#dashboard"
                  aria-current="page"
                  className="block rounded-md bg-stone-900 px-3 py-2 text-sm font-medium text-white"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <main id="dashboard" className="min-w-0 flex-1 rounded-lg border border-stone-300 bg-white p-4 sm:p-6">
          <h2 className="text-lg font-semibold">Dashboard</h2>
          <p className="mt-2 text-sm leading-6 text-stone-600">
            Current backend health from the factory API.
          </p>
          <HealthPanel />
        </main>
      </div>
    </div>
  );
}
