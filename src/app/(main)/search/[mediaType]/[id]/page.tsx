import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import type { MediaType } from '@/shared/types/media';
import { parseTmdbId } from '@/shared/lib/validate';
import { getTitleDetails } from '@/modules/discovery/search/queries/getTitleDetails';
import { getTmdbImageUrl } from '@/infra/tmdb/images';
import { getAppBaseUrl } from '@/shared/lib/appUrl';
import { PageShell } from '@/shared/ui/PageShell';
import type { TitleDetailsPageProps } from '@/modules/discovery/search/types/titleDetails';
import { TitleDetailsView } from '@/modules/discovery/search/components/TitleDetailsView';
import { getMovieCredits } from '@/modules/movie/queries/getMovieCredits';
import { getShowCredits } from '@/modules/show/queries/getShowCredits';
import { getSimilarMovies } from '@/modules/movie/queries/getSimilarMovies';
import { getSimilarShows } from '@/modules/show/queries/getSimilarShows';
import { getTrackedMoviesLookup } from '@/modules/movie/services/getTrackedMoviesLookup';
import { getTrackedShowsLookup } from '@/modules/show/services/getTrackedShowsLookup';

const isMediaType = (value: string): value is MediaType =>
  value === 'movie' || value === 'tv';

export const generateMetadata = async ({
  params,
}: TitleDetailsPageProps): Promise<Metadata> => {
  const { mediaType, id } = await params;
  if (!isMediaType(mediaType)) return {};
  const details = await getTitleDetails(mediaType, id);
  if (!details) return {};

  // This page IS reachable by crawlers (`isPublicPreviewPath` lets `/search/*`
  // through for link previews), but it used to set only a title and description,
  // so a shared search result unfurled with no image at all. Same no-session
  // rule as the library page: TMDB details only, never a viewer-scoped query.
  const baseUrl = await getAppBaseUrl();
  const title = `${details.name} (${details.year})`;
  const description = details.overview || `Details for ${details.name}.`;
  const posterUrl =
    getTmdbImageUrl(details.posterPath, 'poster', 'w500') ?? `${baseUrl}/icons/logo.png`;
  const isPoster = Boolean(details.posterPath);
  const url = `${baseUrl}/search/${mediaType}/${id}`;

  return {
    metadataBase: new URL(baseUrl),
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      siteName: 'Chronicle',
      title,
      description,
      url,
      images: [
        {
          url: posterUrl,
          width: isPoster ? 500 : 1024,
          height: isPoster ? 750 : 1024,
          alt: details.name,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [posterUrl],
    },
  };
};

const TitleDetailsPage = async ({ params }: TitleDetailsPageProps) => {
  const { mediaType, id } = await params;
  if (!isMediaType(mediaType)) {
    notFound();
  }

  let tmdbId: number;
  try {
    tmdbId = parseTmdbId(id);
  } catch {
    notFound();
  }

  const details = await getTitleDetails(mediaType, id);
  if (!details) {
    notFound();
  }

  const lookup = mediaType === 'movie' ? getTrackedMoviesLookup : getTrackedShowsLookup;
  const [credits, similar, trackedIds] = await Promise.all([
    mediaType === 'movie' ? getMovieCredits(id) : getShowCredits(id),
    mediaType === 'movie' ? getSimilarMovies(id) : getSimilarShows(id),
    lookup([tmdbId]).catch(() => new Set<number>()),
  ]);

  return (
    <PageShell
      width="wide"
      title={details.name}
      back={{ href: '/search', label: 'Back to Search' }}
    >
      <TitleDetailsView
        details={details}
        credits={credits}
        similar={similar}
        isTracked={trackedIds.has(tmdbId)}
      />
    </PageShell>
  );
};

export default TitleDetailsPage;
