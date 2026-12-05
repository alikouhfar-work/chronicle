/** How the shared library is ordered. Applied client-side to the fetched list. */
export type ProfileLibrarySort = 'recent' | 'rating' | 'title';

export type ProfileLibrarySortOption = {
  id: ProfileLibrarySort;
  label: string;
};

export type ProfileLibrarySortProps = {
  value: ProfileLibrarySort;
  onChange: (value: ProfileLibrarySort) => void;
};
