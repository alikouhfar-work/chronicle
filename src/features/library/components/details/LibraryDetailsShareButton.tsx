'use client';

import { publicEnv } from '@/shared/lib/publicEnv';

import { useState } from 'react';
import { IconCheck, IconLoader2, IconShare2 } from '@tabler/icons-react';
import { clsx } from 'clsx';
import type { LibraryDetailsShareButtonProps } from '@/features/library/types/libraryDetailsShareButton';
import { buildShareMessage } from '@/features/library/lib/buildShareMessage';
import { toastError } from '@/shared/lib/toast';
import type { ShareState } from '@/features/library/types/shareState';
import { copyMessage, fetchPosterFile, isDismissal } from '@/features/library/lib/libraryDetailsShare';

/** Best-effort poster attach for the native sheet (falls back to a poster URL in text). */

export const LibraryDetailsShareButton = ({
  media,
  mediaType,
  credits,
}: LibraryDetailsShareButtonProps) => {
  const [state, setState] = useState<ShareState>('idle');

  const flashCopied = () => {
    setState('copied');
    setTimeout(() => setState('idle'), 2000);
  };

  const handleShare = async () => {
    if (state !== 'idle') return;
    // Prefer the public app URL when configured: shares sent from a dev
    // server would otherwise carry a localhost link that no device can open.
    const origin =
      publicEnv.configuredAppUrl ?? window.location.origin;
    const { title, text, url, posterUrl } = buildShareMessage({
      media,
      mediaType,
      credits,
      origin,
    });
    // Clipboard fallback carries the full message, not just the link, so a
    // paste still shows poster, name, year, and details link. The headline
    // already leads the text, so no prefix is needed.
    const fullMessage = text;

    // Native sheet (mobile / PWA / desktop Chrome) when available.
    if (typeof navigator.share === 'function') {
      setState('sharing');
      try {
        const files = await fetchPosterFile(posterUrl);
        const withFiles = files && typeof navigator.canShare === 'function' && navigator.canShare({ files });
        await navigator.share(withFiles ? { title, text, url, files } : { title, text, url });
      } catch (error) {
        // User dismissed the sheet — stay silent. Anything else falls
        // back to copying the link so the tap never feels dead.
        // (Name check instead of instanceof: DOMException is not an Error.)
        if (isDismissal(error)) return;
        if (await copyMessage(fullMessage)) flashCopied();
        else toastError('Could not share this title. Please try again.');
      } finally {
        setState((current) => (current === 'sharing' ? 'idle' : current));
      }
      return;
    }

    if (await copyMessage(fullMessage)) flashCopied();
    else toastError('Could not copy the link. Please try again.');
  };

  return (
    <button
      type="button"
      onClick={handleShare}
      disabled={state === 'sharing'}
      aria-label={`Share ${media.name}`}
      className={clsx(
        'apple-pill-btn shrink-0 cursor-pointer border px-3.5 py-1.5 text-xs disabled:cursor-wait',
        state === 'copied'
          ? 'border-success/40 bg-success-soft font-semibold text-success'
          : 'border-line bg-surface-soft font-semibold text-ink-secondary hover:border-line-strong hover:bg-surface-soft-hover hover:text-ink',
      )}
    >
      {state === 'sharing' ? (
        <IconLoader2 size={13} className="animate-spin text-accent-ink" />
      ) : state === 'copied' ? (
        <IconCheck size={13} className="text-success" />
      ) : (
        <IconShare2 size={13} className="text-accent-ink" />
      )}
      <span>{state === 'sharing' ? 'Sharing…' : state === 'copied' ? 'Copied!' : 'Share'}</span>
    </button>
  );
};
