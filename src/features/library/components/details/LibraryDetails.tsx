import { Suspense } from 'react';
import { LibraryDetailsHeader } from '@/features/library/components/details/LibraryDetailsHeader';
import type { LibraryShowDetailsProps } from '@/features/library/types/libraryDetails';
import { LibraryDetailsSeasons } from '@/features/library/components/details/LibraryDetailsSeasons';
import { LibraryDetailsFooter } from '@/features/library/components/details/LibraryDetailsFooter';
import { LibraryDetailsShowWatchToggle } from '@/features/library/components/details/LibraryDetailsShowWatchToggle';
import { LibraryDetailsActionsMenu } from '@/features/library/components/details/LibraryDetailsActionsMenu';
import { LibraryDetailsShareButton } from '@/features/library/components/details/LibraryDetailsShareButton';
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
  const showWatchGroup =
    mediaType === 'tv' ? (
      <RewatchButton
        mediaType="show"
        mediaId={media.id}
        initialCount={media.rewatchCount}
        watched={media.tracking?.status === 'COMPLETED'}
        historyTitle={media.name}
        variant="compact"
      />
    ) : undefined;

  // The bulk write is a menu row, not a header control: it is used once per show,
  // and in the tracking row it read like a fourth state beside the status set.
  const bulkWatch =
    mediaType === 'tv' ? (
      <LibraryDetailsShowWatchToggle
        showId={media.id}
        showWatched={media.tracking?.status === 'COMPLETED'}
      />
    ) : null;

  const shareButton = (
    <LibraryDetailsShareButton media={media} mediaType={mediaType} credits={credits} />
  );

  // Movies keep their watch control in the overflow menu; for a show the group
  // lives in the header beside tracking status, so the menu is share-only.
  const menuActions =
    mediaType === 'movie' ? (
      <RewatchButton
        mediaType="movie"
        mediaId={media.id}
        initialCount={media.rewatchCount}
        watched={media.tracking?.status === 'COMPLETED'}
        historyTitle={media.name}
        fullWidth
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
      {/*
        Mobile only: the actions menu keeps the top-right end of the page where
        its right-aligned dropdown fits the viewport on a narrow screen. The back
        link that used to share this row now comes from `PageShell`.
      */}
      <div className="flex justify-end sm:hidden">
        <LibraryDetailsActionsMenu
          bulkAction={bulkWatch}
          extraActions={menuActions}
          shareButton={shareButton}
        />
      </div>
      <LibraryDetailsHeader
        media={media}
        mediaType={mediaType}
        credits={credits}
        watchAction={showWatchGroup}
        bulkAction={bulkWatch}
        extraActions={menuActions}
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
