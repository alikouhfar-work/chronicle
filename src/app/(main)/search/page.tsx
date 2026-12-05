import { SEARCH_PAGE_COPY, SearchForm, SearchResultLoading } from '@/features/discovery/server';
import type { SearchPageProps } from '@/features/discovery';
import { SearchResults } from '@/app/(main)/search/_components/SearchResults';
import { getSearchPreview } from '@/features/discovery/server';
import { getTmdbImageUrl } from '@/infra/tmdb/images';
import { getAppBaseUrl } from '@/shared/lib/appUrl';
import { DEFAULT_OG_IMAGE_SIZE, defaultOgImageUrl } from '@/shared/lib/ogImage';
import { PageShell } from '@/shared/ui/PageShell';
import type { Metadata } from 'next';
import { Suspense } from 'react';

const DEFAULT_DESCRIPTION = SEARCH_PAGE_COPY.description;
const DEFAULT_TITLE = 'Search movies and TV shows';

export const generateMetadata = async ({
  searchParams,
}: SearchPageProps): Promise<Metadata> => {
  const { query } = await searchParams;
  const trimmed = query?.trim() ?? '';
  const baseUrl = await getAppBaseUrl();

  // The no-query branch points at the default card explicitly. Setting
  // `openGraph` here means the root file convention no longer injects an image
  // (a declared block replaces the inherited one rather than merging), so
  // omitting `images` would ship this route with no preview picture at all.
  if (!trimmed) {
    const ogImage = defaultOgImageUrl(baseUrl);
    return {
      metadataBase: new URL(baseUrl),
      title: 'Search',
      description: DEFAULT_DESCRIPTION,
      alternates: { canonical: `${baseUrl}/search` },
      openGraph: {
        type: 'website',
        siteName: 'Chronicle',
        title: DEFAULT_TITLE,
        description: DEFAULT_DESCRIPTION,
        url: `${baseUrl}/search`,
        images: [{ url: ogImage, ...DEFAULT_OG_IMAGE_SIZE }],
      },
      twitter: {
        card: 'summary_large_image',
        title: DEFAULT_TITLE,
        description: DEFAULT_DESCRIPTION,
        images: [ogImage],
      },
    };
  }

  const preview = await getSearchPreview(trimmed);
  const posterUrl = preview?.posterPath
    ? getTmdbImageUrl(preview.posterPath, 'poster', 'w500')
    : null;

  const shareUrl = `${baseUrl}/search?query=${encodeURIComponent(trimmed)}`;
  const title = preview ? preview.name : `${trimmed} — Search`;
  const description = preview?.overview ?? `Search results for ${trimmed} on Chronicle.`;
  // When TMDB has no poster, set no image at all and let the root
  // `opengraph-image` file convention supply the 1200×630 card. Pointing at
  // `/icons/logo.png` here produced a square that every consumer letterboxes —
  // and because an explicit `images` entry overrides the file convention, it
  // would have shadowed the new card on exactly the routes that need it.
  const ogImages = posterUrl
    ? [
        {
          url: posterUrl,
          width: 500,
          height: 750,
          alt: preview?.name ?? trimmed,
        },
      ]
    : undefined;

  return {
    metadataBase: new URL(baseUrl),
    title,
    description,
    alternates: { canonical: shareUrl },
    openGraph: {
      type: 'website',
      siteName: 'Chronicle',
      title,
      description,
      url: shareUrl,
      ...(ogImages ? { images: ogImages } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      ...(posterUrl ? { images: [posterUrl] } : {}),
    },
  };
};

const SearchPage = async ({ searchParams }: SearchPageProps) => {
  const { query } = await searchParams;

  return (
    <PageShell
      width="wide"
      eyebrow={SEARCH_PAGE_COPY.eyebrow}
      title={SEARCH_PAGE_COPY.title}
      description={SEARCH_PAGE_COPY.description}
    >
      <SearchForm query={query} />
      <Suspense fallback={<SearchResultLoading />}>
        <SearchResults query={query ?? ''} />
      </Suspense>
    </PageShell>
  );
};

export default SearchPage;
