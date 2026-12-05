import { PageShell } from '@/shared/ui/PageShell';
import { LIBRARY_PAGE_COPY, LibraryFilters, LibraryMediaTypeSwitch, LibraryMediaSectionLoading } from '@/features/library';
import type { LibraryPageProps } from '@/features/library';
import { LibraryMovies, LibraryShows } from '@/features/library/server';
import { Suspense } from 'react';

const LibraryPage = async ({ searchParams }: LibraryPageProps) => {
  const { type = 'tv', status = 'all', sort = 'recent', search } = await searchParams;
  const showTv = type === 'tv';
  const showMovie = type === 'movie' && status !== 'dropped';

  return (
    <PageShell
      width="wide"
      eyebrow={LIBRARY_PAGE_COPY.eyebrow}
      title={LIBRARY_PAGE_COPY.title}
      description={LIBRARY_PAGE_COPY.description}
    >
      <LibraryFilters />
      <LibraryMediaTypeSwitch activeType={showTv ? 'tv' : 'movie'} status={status} sort={sort} search={search} />
      {showTv && (
        <Suspense fallback={<LibraryMediaSectionLoading />}>
          <LibraryShows sort={sort} status={status} search={search} />
        </Suspense>
      )}
      {showMovie && (
        <Suspense fallback={<LibraryMediaSectionLoading />}>
          <LibraryMovies sort={sort} status={status} search={search} />
        </Suspense>
      )}
    </PageShell>
  );
};

export default LibraryPage;
