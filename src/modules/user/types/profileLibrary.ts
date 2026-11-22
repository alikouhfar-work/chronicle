export type ProfileLibraryItem = {
  id: string;
  tmdbId: number;
  name: string;
  posterPath: string | null;
  mediaType: 'movie' | 'tv';
  /** Primary date for the card: release date, or first air date for a show. */
  year: number | null;
  status: string | null;
  rating: number | null;
  /** Shows only: watched episodes out of the total. */
  watchedEpisodes?: number;
  totalEpisodes?: number;
};

export type ProfileLibrary = {
  movies: ProfileLibraryItem[];
  shows: ProfileLibraryItem[];
};

export type ProfileLibraryVisibility = 'public' | 'followers' | 'private';
