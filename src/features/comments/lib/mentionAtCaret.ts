import type { ActiveMention } from '@/features/comments/types/mentionComposerTextarea';

export const mentionAtCaret = (value: string, caret: number): ActiveMention | null => {
  const beforeCaret = value.slice(0, caret);
  const match = beforeCaret.match(/(^|[^\w@])@([a-z0-9_]{0,32})$/i);
  if (!match) return null;

  const start = caret - match[0].length + (match[1]?.length ?? 0);
  return { start, end: caret, query: match[2] ?? '' };
};
