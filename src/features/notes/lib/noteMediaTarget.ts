import type { UserNoteEntry } from '@/features/notes/types';

type Target = Pick<
  UserNoteEntry,
  'mediaTitle' | 'mediaSubtitle' | 'mediaHref' | 'mediaPosterPath'
>;

/**
 * Link and labels for a note's media. The targets are resolved against the
 * viewer's own library — every URL is a `/library` route, never a TMDB id the
 * user does not track — so a note whose title has been removed from the library
 * keeps its text but loses its link.
 */
export const movieNoteTarget = (
  tmdbId: number,
  name: string | null,
  posterPath: string | null,
): Target => ({
  mediaTitle: name,
  mediaSubtitle: name ? 'Film' : null,
  mediaHref: name ? `/library/movie/${tmdbId}` : null,
  mediaPosterPath: posterPath,
});

export const showNoteTarget = (
  tmdbId: number,
  name: string | null,
  posterPath: string | null,
): Target => ({
  mediaTitle: name,
  mediaSubtitle: name ? 'Series' : null,
  mediaHref: name ? `/library/tv/${tmdbId}` : null,
  mediaPosterPath: posterPath,
});

export const episodeNoteTarget = (input: {
  showTmdbId: number;
  showName: string;
  episodeId: string;
  seasonNumber: number;
  episodeNumber: number;
  name: string | null;
  /** An episode has no poster of its own; the show's artwork stands in. */
  showPosterPath: string | null;
}): Target => ({
  mediaTitle: input.name,
  mediaSubtitle: `${input.showName} · S${input.seasonNumber}E${input.episodeNumber}`,
  mediaHref: `/library/tv/${input.showTmdbId}/episode/${input.episodeId}`,
  mediaPosterPath: input.showPosterPath,
});

/** The title left the library: keep the note, drop the link. */
export const unavailableNoteTarget = (): Target => ({
  mediaTitle: null,
  mediaSubtitle: 'No longer in your library',
  mediaHref: null,
  mediaPosterPath: null,
});
