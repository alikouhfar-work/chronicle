'use client';

import { useCallback } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { PersonalNotesPanel } from '@/features/notes';
import { PublicReviewsPanel } from '@/features/comments/components/PublicReviewsPanel';
import type {
  MediaCommentTab,
  MediaCommentTabsProps,
} from '@/features/comments/types/mediaCommentTabs';
import { usePrefersReducedMotion } from '@/shared/hooks/usePrefersReducedMotion';
import { resolveTab } from '@/features/comments/lib/resolveTab';
import { MEDIA_COMMENT_TABS } from '@/features/comments/constants';
import { Tabs } from '@/shared/ui/Tabs';


const TAB_LABELS: Record<MediaCommentTab, string> = {
  personal: 'Personal Notes',
  reviews: 'Public Reviews',
};

const TAB_IDS: Record<MediaCommentTab, string> = {
  personal: 'media-comments-tab-personal',
  reviews: 'media-comments-tab-reviews',
};

const PANEL_IDS: Record<MediaCommentTab, string> = {
  personal: 'media-comments-panel-personal',
  reviews: 'media-comments-panel-reviews',
};

export const MediaCommentTabs = ({
  mediaType,
  tmdbId,
  personalNotes,
  viewer = null,
  initialNotes,
  initialReviews,
}: MediaCommentTabsProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const reducedMotion = usePrefersReducedMotion();

  const tabParam = searchParams.get('tab');
  const activeTab = resolveTab(tabParam);

  const selectTab = useCallback(
    (next: MediaCommentTab) => {
      if (next === activeTab) return;

      const params = new URLSearchParams(searchParams.toString());
      if (next === 'reviews') {
        params.set('tab', 'reviews');
      } else {
        params.delete('tab');
      }

      const query = params.toString();
      const hash = typeof window === 'undefined' ? '' : window.location.hash;
      const url = `${query ? `${pathname}?${query}` : pathname}${hash}`;
      router.push(url, { scroll: false });
    },
    [activeTab, pathname, router, searchParams],
  );

  const signInHref = `/login?callbackUrl=${encodeURIComponent(`${pathname}?tab=reviews`)}`;

  const tabs = MEDIA_COMMENT_TABS.map((tab) => ({
    id: tab,
    label: TAB_LABELS[tab],
    domId: TAB_IDS[tab],
    controls: PANEL_IDS[tab],
  }));

  return (
    <section className="w-full" aria-label="Media comments and notes">
      <Tabs
        items={tabs}
        value={activeTab}
        onChange={selectTab}
        ariaLabel="Media comment sections"
      />

      {/*
        Both panels stay mounted so switching tabs never remounts the review
        feed. The reserved min-height keeps the section's footprint stable
        between the shorter Personal Notes panel and the review feed.
      */}
      <div className="mt-4 min-h-[26rem] sm:min-h-[28rem]">
        <div
          id={PANEL_IDS.personal}
          role="tabpanel"
          aria-labelledby={TAB_IDS.personal}
          tabIndex={0}
          hidden={activeTab !== 'personal'}
          className={activeTab === 'personal' && !reducedMotion ? 'animate-fade-in' : undefined}
        >
          <PersonalNotesPanel
            mediaType={mediaType}
            tmdbId={tmdbId}
            viewer={viewer}
            signInHref={signInHref}
            rating={personalNotes?.rating ?? null}
            ratingTargetId={personalNotes?.ratingTargetId ?? null}
            trackingStatus={personalNotes?.trackingStatus ?? null}
            rewatchCount={personalNotes?.rewatchCount}
            initialNotes={initialNotes}
          />
        </div>

        <div
          id={PANEL_IDS.reviews}
          role="tabpanel"
          aria-labelledby={TAB_IDS.reviews}
          tabIndex={0}
          hidden={activeTab !== 'reviews'}
          className={activeTab === 'reviews' && !reducedMotion ? 'animate-fade-in' : undefined}
        >
          <PublicReviewsPanel
            mediaType={mediaType}
            tmdbId={tmdbId}
            viewer={viewer}
            active={activeTab === 'reviews'}
            initialReviews={initialReviews}
          />
        </div>
      </div>
    </section>
  );
};

export default MediaCommentTabs;
