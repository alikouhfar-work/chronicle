import { Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { format } from 'date-fns';
import { IconCalendar, IconClock, IconMessage } from '@tabler/icons-react';
import { getTrackedEpisode } from '@/features/episode-season/server';
import { getEpisodeDetails } from '@/features/episode-season/server';
import { getCommentViewer } from '@/features/comments';
import { MediaCommentTabs } from '@/features/comments';
import { MediaCommentTabsSkeleton } from '@/features/comments';
import { listComments } from '@/features/comments';
import { toInitialCommentPage } from '@/features/comments/server';
import { DEFAULT_COMMENT_LIMIT } from '@/features/comments';
import { listNotes } from '@/features/notes';
import { getTmdbImageUrl } from '@/infra/tmdb/images';
import { getAppBaseUrl } from '@/shared/lib/appUrl';
import { toAbsoluteUrl } from '@/shared/lib/absoluteUrl';
import { PageShell } from '@/shared/ui/PageShell';
import { formatMinutes } from '@/shared/lib/formatMinutes';

import type { EpisodePageProps } from '@/features/episode-season';

export const dynamic = 'force-dynamic';

export const generateMetadata = async ({ params }: EpisodePageProps): Promise<Metadata> => {
  try {
    const { id, episodeId } = await params;
    const details = await getEpisodeDetails(id, episodeId);
    if (!details) return {};

    // Crawlers arrive unauthenticated, so this must not depend on the viewer's
    // session — same rule as the library title page. Before this, an episode
    // page was publicly readable but shipped no `og:` tag at all, so every
    // shared episode link unfurled as a bare URL.
    const baseUrl = await getAppBaseUrl();
    const name = `${details.episode.name} · ${details.show.name}`;
    const description =
      details.episode.overview ||
      `${details.show.name} — episode discussion, reviews and notes on Chronicle.`;
    const posterUrl =
      toAbsoluteUrl(
        getTmdbImageUrl(details.show.posterPath, 'poster', 'w500'),
        baseUrl,
      ) ?? `${baseUrl}/icons/logo.png`;
    const isPoster = Boolean(details.show.posterPath);
    const url = `${baseUrl}/library/tv/${id}/episode/${episodeId}`;

    return {
      metadataBase: new URL(baseUrl),
      title: name,
      description,
      alternates: { canonical: url },
      openGraph: {
        type: 'website',
        siteName: 'Chronicle',
        title: name,
        description,
        url,
        images: [
          {
            url: posterUrl,
            width: isPoster ? 500 : 1024,
            height: isPoster ? 750 : 1024,
            alt: name,
          },
        ],
      },
      twitter: {
        card: 'summary_large_image',
        title: name,
        description,
        images: [posterUrl],
      },
    };
  } catch {
    return {};
  }
};

const EpisodePage = async ({ params }: EpisodePageProps) => {
  const { id, episodeId } = await params;
  const viewer = await getCommentViewer();
  const details = viewer
    ? await getTrackedEpisode(id, episodeId)
    : await getEpisodeDetails(id, episodeId);
  if (!details) notFound();

  const { show, season, episode } = details;
  const initialReviews = toInitialCommentPage(
    await listComments('episode', episode.tmdbId, undefined, DEFAULT_COMMENT_LIMIT),
  );
  const backdropUrl = getTmdbImageUrl(show.backdropPath, 'backdrop', 'w1280');
  const posterUrl = getTmdbImageUrl(show.posterPath, 'poster', 'w342');
  const rating = viewer ? (episode.tracking?.rating ?? null) : null;
  const notes = viewer ? await listNotes('episode', episode.tmdbId) : null;

  return (
    <PageShell
      title={episode.name}
      eyebrow={`${show.name} · S${season.seasonNumber}E${episode.episodeNumber}`}
      back={{ href: `/library/tv/${show.tmdbId}`, label: `Back to ${show.name}` }}
    >
      <section className="glass-panel rounded-card border-line relative overflow-hidden border p-5 sm:p-7">
        {backdropUrl && (
          <Image
            src={backdropUrl}
            alt=""
            fill
            priority
            unoptimized
            sizes="(max-width: 1280px) 100vw, 1280px"
            className="pointer-events-none object-cover opacity-15"
          />
        )}
        <div className="from-surface-sunken/90 via-surface-sunken/60 pointer-events-none absolute inset-0 bg-linear-to-t to-transparent" />

        <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-end">
          {posterUrl && (
            <Image
              src={posterUrl}
              alt={show.name}
              width={120}
              height={180}
              unoptimized
              className="rounded-card border-line shadow-panel hidden shrink-0 border object-cover sm:block"
            />
          )}

          <div className="min-w-0 flex-1 space-y-3">
            <Link
              href={`/library/tv/${show.tmdbId}`}
              className="text-accent-ink hover:text-accent-tint text-xs font-bold tracking-wide uppercase"
            >
              {show.name}
            </Link>

            <div className="text-ink-secondary flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
              {episode.airDate && (
                <span className="inline-flex items-center gap-1.5">
                  <IconCalendar size={14} className="text-ink-subtle" />
                  {format(episode.airDate, 'PPP')}
                </span>
              )}
              {episode.runtime ? (
                <span className="inline-flex items-center gap-1.5">
                  <IconClock size={14} className="text-ink-subtle" />
                  {formatMinutes(episode.runtime)}
                </span>
              ) : null}

              <span className="text-ink-muted inline-flex items-center gap-1.5">
                <IconMessage size={14} className="text-ink-subtle" />
                Episode discussion
              </span>
            </div>

            {episode.overview && (
              <p className="text-ink-secondary max-w-3xl text-sm leading-relaxed">
                {episode.overview}
              </p>
            )}
          </div>
        </div>
      </section>

      <Suspense fallback={<MediaCommentTabsSkeleton />}>
        <MediaCommentTabs
          mediaType="episode"
          tmdbId={episode.tmdbId}
          personalNotes={
            viewer
              ? {
                  // The episode page is scoped to the tracked episode, so the
                  // rating target is always its tracking row.
                  rating,
                  ratingTargetId: episode.id,
                }
              : undefined
          }
          viewer={viewer}
          initialNotes={notes?.success ? notes.notes : undefined}
          initialReviews={initialReviews}
        />
      </Suspense>
    </PageShell>
  );
};

export default EpisodePage;
