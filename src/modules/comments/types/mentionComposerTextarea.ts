import type { PublicUser } from '@/modules/user/types';

export type ActiveMention = { start: number; end: number; query: string };

/** One suggestion row, with the follow state the popover styles. */
export type MentionSuggestion = PublicUser & {
  isFollowed: boolean;
};

export type MentionSearchPayload = { users?: MentionSuggestion[] };

export type MentionComposerTextareaProps = {
  value: string;
  onChange: (value: string) => void;
  mentionIds: Set<string>;
  onMentionIdsChange: (ids: Set<string>) => void;
  disabled: boolean;
  placeholder?: string;
  maxLength?: number;
  invalid?: boolean;
};
