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
import { Button } from '@/shared/ui/Button';

/** Best-effort poster attach for the native sheet (falls back to a poster URL in text). */

export const LibraryDetailsShareButton = ({
  media,
  mediaType,
  credits,
  variant = 'control',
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

  // A header control for movies; a menu row for TV, where the title's only other
  // action (mark every episode watched) makes a menu worth opening.
  const isMenuRow = variant === 'menu';

  return (
    <Button
      type="button"
      variant={isMenuRow ? 'ghost' : 'outline'}
      tone="neutral"
      size="sm"
      onClick={handleShare}
      disabled={state === 'sharing'}
      role={isMenuRow ? 'menuitem' : undefined}
      aria-label={`Share ${media.name}`}
      title={`Share ${media.name}`}
      icon={
        state === 'sharing' ? (
          <IconLoader2 size={14} className="animate-spin text-accent-ink" aria-hidden />
        ) : state === 'copied' ? (
          <IconCheck size={14} className="text-success" aria-hidden />
        ) : (
          <IconShare2 size={14} className="text-accent-ink" aria-hidden />
        )
      }
      className={clsx(
        isMenuRow
          ? 'w-full justify-start gap-2 rounded-xs px-2.5 py-2 text-left text-xs disabled:cursor-wait'
          : 'gap-1.5 px-2.5 text-xs disabled:cursor-wait',
        state === 'copied' &&
          (isMenuRow ? 'text-success hover:bg-success-soft' : 'text-success'),
      )}
    >
      <span>{state === 'sharing' ? 'Sharing…' : state === 'copied' ? 'Copied!' : 'Share'}</span>
    </Button>
  );
};
