import { Suspense } from 'react';
import { LibraryDetailsHeader } from '@/features/library/components/details/LibraryDetailsHeader';
import type { LibraryShowDetailsProps } from '@/features/library/types/libraryDetails';
import { LibraryDetailsSeasons } from '@/features/library/components/details/LibraryDetailsSeasons';
import { LibraryDetailsFooter } from '@/features/library/components/details/LibraryDetailsFooter';
import { LibraryDetailsShowWatchToggle } from '@/features/library/components/details/LibraryDetailsShowWatchToggle';
import { RewatchButton } from '@/features/rewatch';
import { MediaCommentTabs } from '@/features/comments';
import { MediaCommentTabsSkeleton } from '@/features/comments';

export const LibraryDetails = ({
  media,
  mediaType,
  credits,
  similarMedia,
  viewer,
  initialNotes,
  initialReviews,
}: LibraryShowDetailsProps) => {
  // The bulk write is a one-off shortcut, so it rides the header's actions menu
  // rather than competing with the status set for the tracking line. A completed
  // show has no bulk write left, and a menu for a single action is not a menu —
  // `bulkAction` is null then, which is how the header knows to show Share alone.
  const showWatched = mediaType === 'tv' && media.tracking?.status === 'COMPLETED';
  const bulkWatch =
    mediaType === 'tv' && !showWatched ? (
      <LibraryDetailsShowWatchToggle showId={media.id} showWatched={showWatched} />
    ) : null;

  // Movies show their watch control only once they have been watched — a logged
  // watch, or a completed tracking row (completion counts as one watch even with no
  // log). On an untouched title the tracking switch is the control that matters, and
  // a "Watch" button beside it read like a second way to pick a state.
  const movieWatched =
    mediaType === 'movie' &&
    (media.rewatchCount >= 1 || media.tracking?.status === 'COMPLETED');
  const movieWatchAction = movieWatched ? (
    <RewatchButton
      mediaType="movie"
      mediaId={media.id}
      initialCount={media.rewatchCount}
      watched={media.tracking?.status === 'COMPLETED'}
      historyTitle={media.name}
      className="h-control-sm"
    />
  ) : null;

  // Ratings are owned by the Movie/Episode tracking row and are rendered
  // inside the Personal tab, next to (not merged with) the note list.
  const personalNotes =
    mediaType === 'movie'
      ? {
          rating: media.tracking?.rating ?? null,
          ratingTargetId: media.id,
        }
      : {
          rating: null,
          ratingTargetId: null,
          trackingStatus: media.tracking?.status ?? null,
          rewatchCount: media.rewatchCount,
        };

  return (
    <section className="flex w-full min-w-0 flex-1 flex-col gap-y-6 font-sans md:gap-y-8">
      <LibraryDetailsHeader
        media={media}
        mediaType={mediaType}
        credits={credits}
        bulkAction={bulkWatch}
        extraActions={movieWatchAction}
      />
      {mediaType === 'tv' && <LibraryDetailsSeasons show={media} />}
      <Suspense fallback={<MediaCommentTabsSkeleton />}>
        <MediaCommentTabs
          mediaType={mediaType === 'tv' ? 'show' : 'movie'}
          tmdbId={media.tmdbId}
          personalNotes={personalNotes}
          viewer={viewer}
          initialNotes={initialNotes}
          initialReviews={initialReviews}
        />
      </Suspense>
      <LibraryDetailsFooter credits={credits} similarMedia={similarMedia} />
    </section>
  );
};
