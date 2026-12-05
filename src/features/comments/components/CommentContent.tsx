import { Fragment } from 'react';
import { clsx } from 'clsx';
import { tokenizeMentions } from '@/features/comments/lib/tokenizeMentions';
import { COMMENT_CONTENT_DEFAULT_CLASS_NAME } from '@/features/comments/constants';
import type { CommentContentProps } from '@/features/comments/types/commentContent';

/**
 * Renders comment text with `@handles` as chips. Text is always rendered as
 * text nodes (never raw HTML), so mentions can't inject markup.
 *
 * A handle the viewer follows gets a filled accent chip and a leading dot, so
 * "someone I know is being talked about" is legible at a glance.
 */
export const CommentContent = ({ content, className, followedHandles }: CommentContentProps) => {
  const segments = tokenizeMentions(content);

  return (
    <p className={className ?? COMMENT_CONTENT_DEFAULT_CLASS_NAME}>
      {segments.map((segment, index) => {
        if (segment.type !== 'mention') {
          return <Fragment key={index}>{segment.value}</Fragment>;
        }

        const isFollowed = followedHandles?.has(segment.handle) ?? false;

        return (
          <span
            key={index}
            data-mention={segment.handle}
            data-followed={isFollowed ? 'true' : undefined}
            className={clsx(
              'mx-px inline-flex items-center gap-1 rounded-pill border px-1.5 py-px align-baseline text-xs font-semibold whitespace-nowrap',
              isFollowed
                ? 'border-accent-ink bg-accent-bright/25 text-accent-tint'
                : 'border-accent-ink bg-accent-bright/15 text-accent-tint',
            )}
          >
            {isFollowed && <span aria-hidden className="size-1.5 rounded-pill bg-accent-tint" />}
            {segment.raw}
            {isFollowed && <span className="sr-only"> (you follow)</span>}
          </span>
        );
      })}
    </p>
  );
};
