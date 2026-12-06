'use client';

import { useEffect, useRef, useState } from 'react';
import { searchEverything } from '@/app/(main)/search/_components/SearchResults';
import { buildPaletteEntries, idleEntries } from '@/features/discovery';
import type { PaletteEntry } from '@/features/discovery';
import type { UsePaletteSearchResult } from '@/app/_components/types/palette';

const DEBOUNCE_MS = 180;

type Answer = {
  query: string;
  entries: PaletteEntry[];
  error: string | null;
};

/**
 * Debounced search for the palette.
 *
 * Every piece of state here is either an input (the query) or an *answer tagged with
 * the query it belongs to*. Nothing is stored and then cleared:
 *
 *  - `loading` is DERIVED — the query is non-empty and no answer for it has arrived
 *    yet. Storing a boolean meant `setLoading(true)` in an effect body, which
 *    `react-hooks/set-state-in-effect` rejects, and rightly: it costs an extra
 *    render per keystroke.
 *  - `entries` are derived from the answer, so an empty query needs no reset pass.
 *  - the reset-on-close effect is gone entirely because the dialog body that owns
 *    this hook is only MOUNTED while open, so state dies with it.
 *
 * A stale response is dropped by comparing the request sequence, not by aborting:
 * a server action is not abortable, but a late write is what corrupts the list.
 */
export const usePaletteSearch = (): UsePaletteSearchResult => {
  const [query, setQuery] = useState('');
  const [answer, setAnswer] = useState<Answer | null>(null);
  const sequence = useRef(0);

  const trimmed = query.trim();

  useEffect(() => {
    if (!trimmed) return;

    const current = (sequence.current += 1);

    const timer = window.setTimeout(async () => {
      const result = await searchEverything(trimmed);
      // A newer keystroke superseded this request; drop the answer.
      if (current !== sequence.current) return;

      setAnswer(
        result.success
          ? { query: trimmed, entries: buildPaletteEntries(result.results, trimmed), error: null }
          : { query: trimmed, entries: [], error: result.error },
      );
    }, DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [trimmed]);

  const settled = answer && answer.query === trimmed ? answer : null;

  const entries = trimmed.length === 0 ? idleEntries() : (settled?.entries ?? []);
  const error = trimmed.length === 0 ? null : (settled?.error ?? null);
  const loading = trimmed.length > 0 && settled === null;
  const empty = trimmed.length > 0 && settled !== null && entries.length === 0;

  return { query, setQuery, entries, loading, error, empty };
};
