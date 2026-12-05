import type { MediaCommentTab } from '@/features/comments/types/mediaCommentTabs';
import { MEDIA_COMMENT_TABS } from '@/features/comments/constants';

/**
 * Maps the `?tab=` query value to a real tab, defaulting to Personal. The URL is
 * user-controlled, so an unrecognised value must fall back rather than render
 * nothing.
 */
export const resolveTab = (value: string | null): MediaCommentTab =>
  value && MEDIA_COMMENT_TABS.includes(value as MediaCommentTab)
    ? (value as MediaCommentTab)
    : 'personal';
