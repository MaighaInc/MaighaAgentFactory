import type { FactoryConfig } from "../config.js";
import {
  codeChallengeFor,
  createCodeVerifier,
  createStateToken,
  isOidcConfigured,
  OidcClient,
  OidcError,
} from "./oidc.js";
import {
  parseCookies,
  serializeCookie,
  sessionCookieName,
  SessionStore,
  stateCookieName,
  type AuthSession,
} from "./sessions.js";

interface PendingLogin {
  codeVerifier: string;
  nonce: string;
  expiresAt: number;
}

export const pendingLoginTtlMs = 10 * 60 * 1000;

export class AuthFlow {
  private readonly pending = new Map<string, PendingLogin>();
  private readonly sessions: SessionStore;
  private readonly client: OidcClient;

  constructor(
    private readonly config: FactoryConfig,
    private readonly now: () => number = Date.now,
  ) {
    this.sessions = new SessionStore(config.oidcSessionTtlMs, now);
    this.client = new OidcClient(
      {
        issuer: config.oidcIssuer,
        clientId: config.oidcClientId,
        clientSecret: config.oidcClientSecret,
        redirectUri: config.oidcRedirectUri,
        scopes: config.oidcScopes,
        rolesClaim: config.oidcRolesClaim,
      },
      fetch,
      now,
    );
  }

  get configured(): boolean {
    return isOidcConfigured({ issuer: this.config.oidcIssuer, clientId: this.config.oidcClientId });
  }

  async startLogin(): Promise<{ authorizationUrl: string; state: string }> {
    if (!this.configured) {
      throw new OidcError("auth_not_configured", "OIDC login is not configured. Set OIDC_ISSUER and OIDC_CLIENT_ID.");
    }
    this.prunePending();
    const state = createStateToken();
    const nonce = createStateToken();
    const codeVerifier = createCodeVerifier();
    const authorizationUrl = await this.client.authorizationUrl({
      state,
      nonce,
      codeChallenge: codeChallengeFor(codeVerifier),
    });
    this.pending.set(state, { codeVerifier, nonce, expiresAt: this.now() + pendingLoginTtlMs });
    return { authorizationUrl, state };
  }

  cancelLogin(state: string): void {
    this.pending.delete(state);
  }

  async completeLogin(input: { code: string; state: string }): Promise<AuthSession> {
    if (!this.configured) {
      throw new OidcError("auth_not_configured", "OIDC login is not configured. Set OIDC_ISSUER and OIDC_CLIENT_ID.");
    }
    const pending = this.pending.get(input.state);
    this.pending.delete(input.state);
    if (!pending || pending.expiresAt <= this.now()) {
      throw new OidcError("invalid_auth", "The login state is missing, unknown, or expired. Start the login again.");
    }
    const user = await this.client.exchangeCode({
      code: input.code,
      codeVerifier: pending.codeVerifier,
      nonce: pending.nonce,
    });
    return this.sessions.create(user);
  }

  sessionFromCookieHeader(header: string | undefined): AuthSession | null {
    const sessionId = parseCookies(header)[sessionCookieName];
    if (!sessionId) {
      return null;
    }
    return this.sessions.get(sessionId);
  }

  logout(header: string | undefined): void {
    const sessionId = parseCookies(header)[sessionCookieName];
    if (sessionId) {
      this.sessions.destroy(sessionId);
    }
  }

  stateCookie(state: string): string {
    return serializeCookie(stateCookieName, state, {
      maxAgeSeconds: pendingLoginTtlMs / 1000,
      secure: this.secureCookies(),
    });
  }

  clearStateCookie(): string {
    return serializeCookie(stateCookieName, "", { maxAgeSeconds: 0, secure: this.secureCookies() });
  }

  sessionCookie(session: AuthSession): string {
    return serializeCookie(sessionCookieName, session.id, {
      maxAgeSeconds: this.config.oidcSessionTtlMs / 1000,
      secure: this.secureCookies(),
    });
  }

  clearSessionCookie(): string {
    return serializeCookie(sessionCookieName, "", { maxAgeSeconds: 0, secure: this.secureCookies() });
  }

  private secureCookies(): boolean {
    return this.config.oidcRedirectUri.startsWith("https://");
  }

  private prunePending(): void {
    const now = this.now();
    for (const [state, pending] of this.pending) {
      if (pending.expiresAt <= now) {
        this.pending.delete(state);
      }
    }
  }
}
