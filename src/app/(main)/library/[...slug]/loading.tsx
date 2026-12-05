import {
  LibraryDetailsCastSkeleton,
  LibraryDetailsHeaderSkeleton,
  LibraryDetailsNavigationSkeleton,
  LibraryDetailsSimilarMediaSkeleton,
  LibraryDetailsSkeleton,
} from '@/features/library';

const LibraryDetailsPageLoading = () => {
  return (
    <article className="animate-fade-in space-y-8 pb-12 font-sans select-none">
      <LibraryDetailsNavigationSkeleton />
      <LibraryDetailsHeaderSkeleton />
      <LibraryDetailsSkeleton />
      <section className="grid grid-cols-1 gap-6 border-t border-line pt-4 lg:grid-cols-3">
        <LibraryDetailsCastSkeleton />
        <LibraryDetailsSimilarMediaSkeleton />
      </section>
    </article>
  );
};

export default LibraryDetailsPageLoading;
