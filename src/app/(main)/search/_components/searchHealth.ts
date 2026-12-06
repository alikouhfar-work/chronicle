import type { PaletteResults } from '@/features/discovery';

export type SearchHealth =
  | { ok: true }
  | { ok: false; error: string };

type DescribeSearchHealthParams = {
  results: PaletteResults;
  /** The TMDB catalogue call threw. */
  catalogueFailed: boolean;
  /** Any of the four sources threw. */
  anySourceFailed: boolean;
  catalogueError: unknown;
};

const messageOf = (error: unknown): string =>
  error instanceof Error ? error.message : 'Could not search right now.';

/**
 * Whether the palette should show results or an error.
 *
 * The rule that took two attempts to get right: a failed source is only worth an error
 * surface when it left the palette with NOTHING to show. Empty on its own is a valid
 * answer — `searchUsers` deliberately excludes the viewer, so a signed-in `@demo`
 * searching "demo" correctly finds nobody — and blaming the catalogue for that is a
 * misleading error.
 *
 * The reason this matters beyond tidiness: in Iran, direct TMDB access is blocked, so
 * `searchMedia` fails constantly. If a catalogue failure were fatal, the palette would
 * be unusable even for titles the user already owns and that live in the database.
 */
export const describeSearchHealth = ({
  results,
  catalogueFailed,
  anySourceFailed,
  catalogueError,
}: DescribeSearchHealthParams): SearchHealth => {
  const nothingToShow =
    results.media.length === 0 && results.people.length === 0 && results.users.length === 0;

  if (nothingToShow && anySourceFailed && catalogueFailed) {
    return { ok: false, error: messageOf(catalogueError) };
  }

  return { ok: true };
};
