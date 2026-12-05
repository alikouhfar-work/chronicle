export { LIBRARY_PAGE_COPY } from './constants';
export { LibraryFilters } from './components/LibraryFilters';
export { LibraryMediaSectionLoading } from './components/LibraryMediaSectionLoading';
export { LibraryMediaTypeSwitch } from './components/LibraryMediaTypeSwitch';
export { LibraryDetailsSkeleton } from './components/details/LibraryDetailsSkeleton';
export { LibraryDetailsCastSkeleton } from './components/details/LibraryDetailsCastSkeleton';
export { LibraryDetailsHeaderSkeleton } from './components/details/LibraryDetailsHeaderSkeleton';
export { LibraryDetailsSimilarMediaSkeleton } from './components/details/LibraryDetailsSimilarMediaSkeleton';
export { LibraryDetailsNavigation } from './components/details/LibraryDetailsNavigation';
export { LibraryDetailsNavigationSkeleton } from './components/details/LibraryDetailsNavigationSkeleton';

export type { MediaStatusFilter } from './types/mediaStatusFilter';
export type { MediaSortFilter } from './types/mediaSortFilter';
export type { MediaTypeFilter } from './types/mediaTypeFilter';

/**
 * Barrel — the feature's public surface (Constitution Article III.2).
 *
 * Everything below is what code OUTSIDE `src/features/library/` may import; this file
 * is the only legal entry point, and calling code must never deep-import an internal
 * file. The list was derived from real call sites, so it is the exported capability
 * set rather than the whole module, and internals stay unexported on purpose. Add a
 * re-export here only when a genuine external consumer needs it.
 */
export { addMediaAction } from './actions/addMediaAction';
export { LibraryMediaTrackButton } from './components/LibraryMediaTrackButton';
export { LibraryMediaViewDetailsButton } from './components/LibraryMediaViewDetailsButton';
export { DetailsCastList } from './components/details/DetailsCastList';
export type { LibraryDetailsPageProps } from './types/libraryDetailsPage';

export type { LibraryPageProps } from './types/libraryPage';
export type { TrackedMedia } from './types/trackedMedia';
