/**
 * The only place that reads server environment variables (WP-29).
 *
 * No `import 'server-only'` here on purpose: `tsx` scripts (e2e/seed.ts) and
 * next.config's helpers import this graph directly, and the marker throws outside
 * the Next bundler. Nothing leaks either way — Next only inlines NEXT_PUBLIC_*
 * values, so a server-only name is `undefined` in a client bundle. Client files
 * importing this module are rejected by the architecture test instead.
 *
 * Deliberately getters rather than frozen constants: a few suites and scripts
 * assign `process.env` after the module graph is imported, and a snapshot taken
 * at import time would silently ignore them. Fail-fast is applied where a missing
 * value is never survivable (`DATABASE_URL`, `AUTH_SECRET`); everything a
 * deployment can legitimately omit (demo token, cron secret, Google creds) stays
 * optional so the app still boots and the feature degrades.
 */

const missing = (name: string): never => {
  throw new Error(`[env] ${name} is not set`);
};

/**
 * The demo account is public by design, so its password has a known default.
 * Override `DEMO_USER_PASSWORD` to rotate it; the reset route re-hashes whatever
 * this resolves to, so the seeded credentials always match the login form.
 */
const DEMO_PASSWORD_FALLBACK = 'chronicle-demo';

export const env = {
  /* --- runtime mode ------------------------------------------------------ */
  get isProduction(): boolean {
    return process.env.NODE_ENV === 'production';
  },
  get isBuildPhase(): boolean {
    return process.env.NEXT_PHASE === 'phase-production-build';
  },
  get vercelUrl(): string | undefined {
    return process.env.VERCEL_URL;
  },

  /* --- database ---------------------------------------------------------- */
  get databaseUrl(): string {
    return process.env.DATABASE_URL ?? missing('DATABASE_URL');
  },

  /* --- auth -------------------------------------------------------------- */
  get authSecret(): string {
    return process.env.AUTH_SECRET ?? missing('AUTH_SECRET');
  },
  get googleId(): string | undefined {
    return process.env.AUTH_GOOGLE_ID;
  },
  get googleSecret(): string | undefined {
    return process.env.AUTH_GOOGLE_SECRET;
  },
  get hasGoogle(): boolean {
    return Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);
  },
  get demoUserEmail(): string {
    return process.env.DEMO_USER_EMAIL ?? 'demo@chronicle.local';
  },
  get demoUserPassword(): string {
    return process.env.DEMO_USER_PASSWORD ?? DEMO_PASSWORD_FALLBACK;
  },
  /**
   * When on, the login form arrives pre-filled with the demo account and the
   * dashboard advertises it. Off by default: a real deployment must opt in to
   * publishing a shared password.
   */
  get demoLoginEnabled(): boolean {
    return process.env.DEMO_LOGIN_ENABLED === 'true';
  },

  /* --- TMDB (single shared token) ---------------------------------------- */
  get tmdbBaseUrl(): string | undefined {
    return process.env.TMDB_BASE_URL;
  },
  get tmdbAccessToken(): string | undefined {
    return process.env.TMDB_ACCESS_TOKEN ?? process.env.DEMO_TMDB_TOKEN;
  },
  get hasTmdbToken(): boolean {
    return Boolean(process.env.TMDB_ACCESS_TOKEN ?? process.env.DEMO_TMDB_TOKEN);
  },

  /* --- storage ----------------------------------------------------------- */
  get commentStorageDir(): string {
    return process.env.COMMENT_STORAGE_DIR ?? '.data/comment-uploads';
  },
  get s3PublicBaseUrl(): string {
    return process.env.S3_PUBLIC_BASE_URL ?? '';
  },

  /* --- operator endpoints ------------------------------------------------ */
  get cronSecret(): string | undefined {
    return process.env.CRON_SECRET;
  },
};
