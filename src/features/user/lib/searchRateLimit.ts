/**
 * Per-account sliding window for the mention autocomplete. Deliberately cheap
 * and process-local: it exists to stop one typing session from becoming a query
 * per keystroke, not to be a security boundary.
 */
const RATE_LIMIT = 30;
const RATE_WINDOW_MS = 60_000;

const searchWindows = new Map<string, { startedAt: number; count: number }>();

/** Returns `null` when the call is allowed, or the seconds to wait when not. */
export const consumeSearchLimit = (userId: string, now = Date.now()): number | null => {
  for (const [key, window] of searchWindows) {
    if (now - window.startedAt >= RATE_WINDOW_MS) searchWindows.delete(key);
  }

  const current = searchWindows.get(userId);
  if (!current || now - current.startedAt >= RATE_WINDOW_MS) {
    searchWindows.set(userId, { startedAt: now, count: 1 });
    return null;
  }

  if (current.count >= RATE_LIMIT) {
    return Math.max(1, Math.ceil((current.startedAt + RATE_WINDOW_MS - now) / 1000));
  }

  current.count += 1;
  return null;
};

/** Test hook: the window map outlives a module reset otherwise. */
export const resetSearchRateLimit = (): void => searchWindows.clear();
