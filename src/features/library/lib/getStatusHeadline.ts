import type { ShowStatusKey } from '@/features/library/types/showStatus';
import { STATUS_HEADLINES } from '@/features/library/lib/showStatusHeadlines';

/**
 * Picks the headline line for a show's lifecycle state. Deterministic on `seed` so a
 * card does not reshuffle its copy on every render.
 */
export const getStatusHeadline = (
  status: string | undefined,
  seed: number,
  isEnded: boolean,
): string | null => {
  const key = status?.toUpperCase() as ShowStatusKey | undefined;
  if (!key || !(key in STATUS_HEADLINES)) return null;

  // If completed and ended, return no headline from the lookup — the
  // component renders COMPLETED_ENDED_HEADLINE for that case instead.
  if (key === 'COMPLETED' && isEnded) return null;

  const lines = STATUS_HEADLINES[key];
  return lines[seed % lines.length] ?? null;
};
