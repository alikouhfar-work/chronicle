'use client';

import { useSyncExternalStore } from 'react';

const subscribe = (): (() => void) => () => undefined;

const getSnapshot = (): boolean => true;

const getServerSnapshot = (): boolean => false;

/**
 * Whether this render is happening on the client, after hydration.
 *
 * The supported way to write "render nothing until hydration" without a hydration
 * mismatch: `getServerSnapshot` reports `false` so the server renders the empty branch,
 * and React corrects to `true` on the client's first pass.
 *
 * This exists instead of `useState(false)` + `useEffect(() => setHydrated(true))`
 * because `react-hooks/set-state-in-effect` rejects that shape, and it is right to: a
 * state variable that is only ever set by an effect is a render-time branch pretending
 * to be state.
 *
 * A bare `typeof document === 'undefined'` check in the render body is NOT a substitute:
 * it returns different things on the server and the client for the same render, which is
 * the definition of a hydration mismatch.
 */
export const useHasHydrated = (): boolean => useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
