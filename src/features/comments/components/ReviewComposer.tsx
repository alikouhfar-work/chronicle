'use client';

import { useRef } from 'react';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { IconAlertCircle, IconLoader2, IconLock, IconMessage, IconPhoto, IconSend, IconX } from '@tabler/icons-react';
import { MentionComposerTextarea } from '@/features/comments/components/MentionComposerTextarea';
import {
  COMMENT_ALLOWED_IMAGE_TYPES,
  COMMENT_MAX_LENGTH,
  MAX_ATTACHMENTS,
} from '@/features/comments/constants';
import type { ReviewComposerProps } from '@/features/comments/types/reviewComposer';
import { Button } from '@/shared/ui/Button';
import { IconButton } from '@/shared/ui/IconButton';

/** The review composer: textarea, attachment tray, and the submit/sign-in pair. */
export const ReviewComposer = ({
  viewer,
  content,
  onContentChange,
  mentionIds,
  onMentionIdsChange,
  attachments,
  onRemoveAttachment,
  onSelectFiles,
  onSubmit,
  uploading,
  submitting,
  error,
  signInHref,
}: ReviewComposerProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canSubmit = Boolean(viewer) && !submitting && !uploading && content.trim().length > 0;

  return (
    <form onSubmit={onSubmit} className="glass-card space-y-3 rounded-card border border-line p-5 sm:p-6">
      <div className="flex items-center gap-2 text-xs font-bold tracking-tight text-accent-ink uppercase">
        <IconMessage size={15} />
        <span>Write a public review</span>
      </div>

      <MentionComposerTextarea
        value={content}
        onChange={onContentChange}
        mentionIds={mentionIds}
        onMentionIdsChange={onMentionIdsChange}
        disabled={!viewer || submitting}
        maxLength={COMMENT_MAX_LENGTH}
        invalid={error !== null}
        placeholder={
          viewer
            ? 'Share your thoughts with everyone... Type @ to mention someone.'
            : 'Sign in to share your thoughts with everyone.'
        }
      />

      {attachments.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label="Attached images">
          {attachments.map((attachment) => (
            <li key={attachment.id} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={attachment.url}
                alt="Attachment preview"
                className="size-20 rounded-control border border-line object-cover"
              />
              <IconButton
                type="button"
                onClick={() => onRemoveAttachment(attachment.id)}
                disabled={submitting}
                aria-label="Remove attachment"
                variant="soft"
                tone="danger"
                size="sm"
                className="absolute -top-1.5 -right-1.5 shadow-card"
                icon={<IconX size={12} />}
              />
            </li>
          ))}
        </ul>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept={COMMENT_ALLOWED_IMAGE_TYPES.join(',')}
        multiple
        className="sr-only"
        onChange={(event) => onSelectFiles(event.target.files)}
      />

      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={!viewer || uploading || submitting || attachments.length >= MAX_ATTACHMENTS}
            variant="outline"
            tone="neutral"
            size="sm"
            icon={
              uploading ? (
                <IconLoader2 size={14} className="animate-spin motion-reduce:animate-none" />
              ) : (
                <IconPhoto size={14} />
              )
            }
          >
            {uploading ? 'Uploading…' : 'Attach image'}
          </Button>
          <span className="text-micro text-ink-muted">
            {attachments.length}/{MAX_ATTACHMENTS}
          </span>
        </div>

        {viewer ? (
          <Button
            type="submit"
            disabled={!canSubmit}
            variant="solid"
            tone="accent"
            size="md"
            icon={
              submitting ? (
                <IconLoader2 size={15} className="animate-spin motion-reduce:animate-none" />
              ) : (
                <IconSend size={15} />
              )
            }
          >
            {submitting ? 'Posting…' : 'Post review'}
          </Button>
        ) : (
          <ButtonLink
            href={signInHref}
            variant="solid"
            tone="accent"
            size="md"
            icon={<IconLock size={14} />}
          >
            Sign in to post
          </ButtonLink>
        )}
      </div>

      {error && (
        <p role="alert" className="flex items-start gap-2 rounded-control border border-danger/30 bg-danger-soft px-3 py-2 text-xs text-danger">
          <IconAlertCircle size={15} className="mt-px shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </form>
  );
};
