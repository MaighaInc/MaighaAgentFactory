import { useState } from "react";
import { loginPath, permissionSummary, sessionPermissions, type DashboardSession } from "./auth";

export function AuthBar({
  session,
  onSignOut,
}: {
  session: DashboardSession;
  onSignOut: () => Promise<void>;
}) {
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const permissions = sessionPermissions(session);

  async function handleSignOut(): Promise<void> {
    setSigningOut(true);
    setError(null);
    try {
      await onSignOut();
    } catch (signOutError: unknown) {
      setError(signOutError instanceof Error ? signOutError.message : "Sign out failed.");
    } finally {
      setSigningOut(false);
    }
  }

  if (!session.configured) {
    return (
      <div className="text-sm text-stone-600">
        <p>Login not configured</p>
        <p className="text-xs text-stone-500">API routes stay open on loopback.</p>
      </div>
    );
  }

  if (!session.authenticated || !session.user) {
    return (
      <div className="text-sm text-stone-600">
        <p>Not signed in</p>
      </div>
    );
  }

  const displayName = session.user.name || session.user.email || session.user.subject;
  return (
    <div className="flex flex-col items-start gap-1 text-sm text-stone-700 sm:items-end">
      <p className="font-medium text-stone-900">Signed in as {displayName}</p>
      {session.user.email ? <p className="text-xs text-stone-600">{session.user.email}</p> : null}
      <p className="text-xs text-stone-600">
        Roles: {session.user.roles.length > 0 ? session.user.roles.join(", ") : "none"}
      </p>
      <p className="text-xs text-stone-600">Allowed actions: {permissionSummary(permissions)}</p>
      {session.expiresAt ? (
        <p className="text-xs text-stone-500">Session ends: {session.expiresAt}</p>
      ) : null}
      <button
        type="button"
        onClick={() => void handleSignOut()}
        disabled={signingOut}
        className="mt-1 rounded-md border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium text-stone-800 disabled:opacity-60"
      >
        {signingOut ? "Signing out…" : "Sign out"}
      </button>
      {error ? (
        <p role="alert" className="text-xs text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function SignInGate() {
  return (
    <section
      aria-labelledby="sign-in-required-heading"
      className="mx-auto mt-6 max-w-xl rounded-lg border border-stone-300 bg-white p-6"
    >
      <h2 id="sign-in-required-heading" className="text-lg font-semibold">
        Sign in required
      </h2>
      <p className="mt-2 text-sm leading-6 text-stone-600">
        OIDC login is configured for this factory. Sign in with your identity provider to use the dashboard.
      </p>
      <a
        href={loginPath}
        className="mt-4 inline-block rounded-md bg-stone-900 px-4 py-2 text-sm font-medium text-white"
      >
        Sign in
      </a>
      <p className="mt-4 text-xs leading-5 text-stone-500">
        The actions you can use depend on the roles in your ID token claim.
      </p>
    </section>
  );
}
