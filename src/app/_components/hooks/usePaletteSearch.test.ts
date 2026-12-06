import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/**
 * The palette's debounce, asserted as arithmetic.
 *
 * The bug this guards against was invisible in a code review: the constant was 180ms,
 * which reads like a debounce and behaves like none at a normal typing speed. Measured
 * on :3000, "vampire" fired one server action per keystroke — 5 requests, each doing a
 * TMDB call plus up to three database reads.
 *
 * The window has to be longer than a keystroke interval, or the cleanup below it never
 * fires and every character is its own request.
 */
const KEYSTROKE_INTERVALS_MS = { fast: 80, normal: 120, deliberate: 200, slow: 260 };

const DEBOUNCE_MS = (() => {
  // Read from the source rather than duplicated, so the assertion tracks the code.
  // Resolved from the project root: vitest transforms this module, so `import.meta.url`
  // is not a `file:` URL here.
  const source = readFileSync('src/app/_components/hooks/usePaletteSearch.ts', 'utf8');
  const match = source.match(/const DEBOUNCE_MS = (\d+);/);
  if (!match) throw new Error('DEBOUNCE_MS not found in usePaletteSearch.ts');
  return Number(match[1]);
})();

/** How many requests a burst of keystrokes costs, given the debounce. */
const requests = (keystrokes: number, intervalMs: number): number => {
  // A request fires when the gap between two keystrokes exceeds the debounce, plus one
  // for the final keystroke.
  if (intervalMs >= DEBOUNCE_MS) return keystrokes;
  return 1;
};

describe('palette debounce', () => {
  it('collapses a typed word into a single request at every human speed', () => {
    for (const [label, interval] of Object.entries(KEYSTROKE_INTERVALS_MS)) {
      expect(requests(7, interval), `at ${label} speed (${interval}ms/key)`).toBe(1);
    }
  });

  it('is longer than a deliberate keystroke, not just a fast one', () => {
    // The original 180ms failed exactly here: it beat the fast typist and lost to
    // everyone else, which is the worst of both.
    expect(DEBOUNCE_MS).toBeGreaterThan(KEYSTROKE_INTERVALS_MS.deliberate);
  });

  it('is short enough that a result still feels immediate', () => {
    expect(DEBOUNCE_MS).toBeLessThanOrEqual(500);
  });
});
