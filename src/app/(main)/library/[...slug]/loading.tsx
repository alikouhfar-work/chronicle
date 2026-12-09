import {
  LibraryDetailsCastSkeleton,
  LibraryDetailsHeaderSkeleton,
  LibraryDetailsSimilarMediaSkeleton,
  LibraryDetailsSkeleton,
} from '@/features/library';
import { MediaCommentTabsSkeleton } from '@/features/comments';
import { BackButton } from '@/shared/ui/BackButton';

/**
 * The page's shape while the title loads, in the same order and rhythm as the
 * real page: back control, the mobile menu corner, the header card, the seasons
 * panel (nothing for a movie), the discussion, then cast and similar titles.
 *
 * The back control is the real one — it is static, so a skeleton of it would only
 * add a flash — and the comments skeleton reserves the panel's height. Loading
 * files are not given the route params, so the media-dependent pieces read the
 * segment themselves.
 */
const LibraryDetailsPageLoading = () => {
  return (
    <article className="animate-fade-in w-full space-y-6 font-sans md:space-y-8">
      <BackButton href="/library" label="Back to Library" />

      {/* The mobile actions menu lives at the page's top-right corner. */}
      <div className="flex justify-end sm:hidden">
        <div className="size-8 animate-pulse rounded-control border border-line-control bg-surface-soft" />
      </div>

      <LibraryDetailsHeaderSkeleton />
      <LibraryDetailsSkeleton />
      <MediaCommentTabsSkeleton />

      <div className="grid w-full min-w-0 grid-cols-1 gap-6 border-t border-line pt-4 lg:grid-cols-3">
        <LibraryDetailsCastSkeleton />
        <LibraryDetailsSimilarMediaSkeleton />
      </div>
    </article>
  );
};

export default LibraryDetailsPageLoading;
