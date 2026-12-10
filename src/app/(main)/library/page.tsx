import { Suspense } from 'react';
import { IconDeviceTv, IconMovie } from '@tabler/icons-react';
import { PageShell } from '@/shared/ui/PageShell';
import { TabNav } from '@/shared/ui/TabNav';
import type { TabNavItem } from '@/shared/types/tabs';
import {
  LIBRARY_PAGE_COPY,
  LibraryFilters,
  LibraryMediaSectionLoading,
  buildHref,
} from '@/features/library';
import type { LibraryPageProps } from '@/features/library';
import { LibraryMovies, LibraryShows } from '@/features/library/server';

/**
 * The media-type switch is the shared `TabNav` — the same strip as every other set
 * of tabs, rendered as two addresses rather than two pieces of state.
 *
 * The page renders it directly, in this Server Component, because that is where the
 * URL state lives: no wrapper component, no client leaf, no second drawing of a tab
 * strip. The icons are rendered elements (`iconNode`) because a component reference
 * cannot cross into a Client Component prop; `TabDecoration` colours them with the
 * active/inactive ink.
 */
const LibraryPage = async ({ searchParams }: LibraryPageProps) => {
  const { type = 'tv', status = 'all', sort = 'recent', search } = await searchParams;
  const showTv = type === 'tv';
  const showMovie = type === 'movie' && status !== 'dropped';

  const mediaTypeItems: readonly TabNavItem<'tv' | 'movie'>[] = [
    {
      id: 'tv',
      label: 'TV Series',
      iconNode: <IconDeviceTv size={14} aria-hidden />,
      href: buildHref('tv', { status, sort, search }),
    },
    {
      id: 'movie',
      label: 'Movies',
      iconNode: <IconMovie size={14} aria-hidden />,
      href: buildHref('movie', { status, sort, search }),
    },
  ];

  return (
    <PageShell
      eyebrow={LIBRARY_PAGE_COPY.eyebrow}
      title={LIBRARY_PAGE_COPY.title}
      description={LIBRARY_PAGE_COPY.description}
    >
      <LibraryFilters />
      <TabNav
        ariaLabel="Library media type"
        activeId={showTv ? 'tv' : 'movie'}
        items={mediaTypeItems}
        className="pt-1"
      />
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
