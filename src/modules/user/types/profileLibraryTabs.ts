import type { ProfileLibraryItem } from '@/modules/user/types/profileLibrary';

export type ProfileLibraryTab = 'shows' | 'movies';

export type ProfileLibraryTabsProps = {
  movies: ProfileLibraryItem[];
  shows: ProfileLibraryItem[];
};
