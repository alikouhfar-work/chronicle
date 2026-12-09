import Image from 'next/image';
import Link from 'next/link';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { getTitleDetails } from '@/features/search/server';
import { MediaCommentTabs } from '@/features/comments';
import { MediaCommentTabsSkeleton } from '@/features/comments';
import { getTmdbImageUrl } from '@/infra/tmdb/images';
import type { PublicMediaPreviewProps } from '@/features/library/types/publicMediaPreview';

/**
 * What a signed-out visitor (and every link-preview crawler) sees for a library
 * URL: public TMDB details plus the review feed. Session-free on purpose, so it
 * lives outside the page file the authenticated branch owns.
 */
export const PublicMediaPreview = async ({ mediaType, id }: PublicMediaPreviewProps) => {
  const tmdbId = Number(id);
  if (!Number.isInteger(tmdbId) || tmdbId <= 0) notFound();

  const details = await getTitleDetails(mediaType, id);
  if (!details) notFound();

  const posterUrl = getTmdbImageUrl(details.posterPath, 'poster', 'w500');

  return (
    <article className="space-y-6 py-8 font-sans">
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-ink">
          {details.name}
          {details.year && details.year !== 'N/A' ? ` (${details.year})` : ''}
        </h1>
        {posterUrl && (
          <Image
            src={posterUrl}
            alt={details.name}
            width={300}
            height={450}
            unoptimized
            className="rounded-card border border-line"
          />
        )}
        {details.overview && (
          <p className="text-sm leading-relaxed text-ink-secondary">{details.overview}</p>
        )}
        {/* The signed-out visitor is looking at a library URL, so the place this
            actually asks them to go is the library itself. This used to point at
            `/search?query=…`, which stopped existing when search became a ⌘K
            palette — the button led to a 404 on every shared link. */}
        <Link
          href={`/library/${mediaType === 'tv' ? 'tv' : 'movie'}/${id}`}
          className="inline-flex rounded-pill bg-accent px-4 py-2 text-xs font-semibold text-on-accent"
        >
          Open in Chronicle
        </Link>
      </div>

      <Suspense fallback={<MediaCommentTabsSkeleton />}>
        <MediaCommentTabs
          mediaType={mediaType === 'tv' ? 'show' : 'movie'}
          tmdbId={tmdbId}
          viewer={null}
        />
      </Suspense>
    </article>
  );
};
