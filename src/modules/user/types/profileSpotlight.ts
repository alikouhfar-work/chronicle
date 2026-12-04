/**
 * A row in the profile's "currently watching" spotlight.
 *
 * A film and a show cannot share one shape honestly — a film has minutes behind
 * it and a show has episodes — so the union carries the lens it was built with
 * and the component renders the matching line. `null` on the page means there is
 * nothing in progress, which the spotlight handles as its own empty state rather
 * than by hiding the section (a missing spotlight reads as a broken page).
 */
export type ProfileSpotlight =
  | {
      kind: 'movie';
      title: string;
      tmdbId: number;
      posterPath: string | null;
      year: number | null;
      /** Total runtime of the film, when TMDB knows it. */
      runtime: number | null;
      addedAt: Date;
      status: string;
    }
  | {
      kind: 'show';
      title: string;
      tmdbId: number;
      posterPath: string | null;
      year: number | null;
      watchedEpisodes: number;
      totalEpisodes: number;
      addedAt: Date;
      status: string;
    };

/** What the spotlight needs from the viewer, on top of the title. */
export type ProfileSpotlightProps = {
  spotlight: ProfileSpotlight | null;
  /** Owner sees a second action; a visitor gets one. */
  isOwner?: boolean;
};
