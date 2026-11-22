'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { IconAlertCircle, IconLoader2, IconLock, IconMessage, IconPhoto, IconSend, IconX } from '@tabler/icons-react';
import { MentionComposerTextarea } from '@/modules/comments/components/MentionComposerTextarea';
import {
  COMMENT_ALLOWED_IMAGE_TYPES,
  COMMENT_MAX_LENGTH,
  MAX_ATTACHMENTS,
} from '@/modules/comments/constants';
import type { ReviewComposerProps } from '@/modules/comments/types/reviewComposer';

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
              <button
                type="button"
                onClick={() => onRemoveAttachment(attachment.id)}
                disabled={submitting}
                aria-label="Remove attachment"
                className="absolute -top-1.5 -right-1.5 flex size-5 cursor-pointer items-center justify-center rounded-pill bg-danger text-canvas shadow-card hover:bg-danger/90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <IconX size={12} />
              </button>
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
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={!viewer || uploading || submitting || attachments.length >= MAX_ATTACHMENTS}
            className="apple-pill-btn cursor-pointer border border-line bg-surface-soft px-3.5 py-2 text-xs font-semibold text-ink-secondary hover:bg-surface-soft-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            {uploading ? (
              <IconLoader2 size={14} className="animate-spin motion-reduce:animate-none" />
            ) : (
              <IconPhoto size={14} />
            )}
            {uploading ? 'Uploading…' : 'Attach image'}
          </button>
          <span className="text-micro text-ink-muted">
            {attachments.length}/{MAX_ATTACHMENTS}
          </span>
        </div>

        {viewer ? (
          <button
            type="submit"
            disabled={!canSubmit}
            className="apple-pill-btn cursor-pointer bg-accent px-5 py-2.5 text-xs font-bold text-ink shadow-lg shadow-accent/25 hover:bg-accent-strong disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
          >
            {submitting ? (
              <IconLoader2 size={15} className="animate-spin motion-reduce:animate-none" />
            ) : (
              <IconSend size={15} />
            )}
            {submitting ? 'Posting…' : 'Post review'}
          </button>
        ) : (
          <Link
            href={signInHref}
            className="apple-pill-btn bg-accent px-5 py-2.5 text-xs font-bold text-ink shadow-lg shadow-accent/25 hover:bg-accent-strong sm:text-sm"
          >
            <IconLock size={14} />
            Sign in to post
          </Link>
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
