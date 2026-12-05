'use client';

import { useState } from 'react';
import { IconCheck, IconShare } from '@tabler/icons-react';
import { toastError } from '@/shared/lib/toast';
import type { ProfileShareButtonProps } from '@/features/user/types/profileShareButton';

/**
 * Share, on a profile.
 *
 * It was a `<button>` with no handler — a control that looks interactive and
 * does nothing, which is worse than no control. Three strategies, in order:
 *
 *   1. `navigator.share` where the platform has it (iOS, Android, Safari) — the
 *      native sheet is what a phone user expects from a Share control.
 *   2. `navigator.clipboard.writeText` otherwise, with a check mark for a moment
 *      so the click has a visible result rather than a silent success.
 *   3. Both unavailable: report it. Never pretend the link was copied.
 *
 * The URL is read from `location` at click time rather than passed from the
 * server, because the page can be reached at any origin (localhost, a preview
 * deployment, the custom domain) and the link should be the one the viewer is
 * actually on.
 */
export const ProfileShareButton = ({ username, displayName }: ProfileShareButtonProps) => {
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = window.location.href;
    const title = `${displayName} on Chronicle`;

    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        // A dismissed share sheet is a normal outcome, not a failure to report.
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toastError(
        'Sharing is unavailable in this browser.',
        `Copy this page's address to share @${username}.`,
      );
    }
  };

  return (
    <button
      type="button"
      onClick={share}
      aria-label={copied ? 'Profile link copied' : 'Share profile'}
      className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-control border border-line-control bg-surface-soft text-ink-secondary transition-colors hover:border-line-strong hover:text-ink lg:h-10 lg:w-10"
    >
      {copied ? (
        <IconCheck size={15} className="text-success" aria-hidden />
      ) : (
        <IconShare size={15} aria-hidden />
      )}
    </button>
  );
};
