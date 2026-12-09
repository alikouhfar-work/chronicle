'use client';

import { useEffect, useRef } from 'react';
import { IconChecks, IconCircleDot, IconHistory, IconRotateClockwise } from '@tabler/icons-react';
import type { EpisodeWatchScopeDialogProps } from '@/features/episode-season/types/episodeWatchScopeDialog';
import { toastError } from '@/shared/lib/toast';

/**
 * The question behind one episode click: should the earlier episodes of the
 * season come along? It is asked only when there is something to include —
 * a season premiere, or a season whose earlier episodes are already in the
 * right state, still logs in one click.
 *
 * The rewatch variant hands unwatch/history back to `WatchActionModal` through
 * `onMoreOptions`, so there is still exactly one place that clears watches.
 */
export const EpisodeWatchScopeDialog = ({
  scope,
  episodeNumber,
  seasonName,
  previousCount,
  onChoose,
  onMoreOptions,
  onClose,
}: EpisodeWatchScopeDialogProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const isWatch = scope === 'watch';
  const total = previousCount + 1;
  const earlierNoun = previousCount === 1 ? 'episode' : 'episodes';

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) {
      try {
        dialog.showModal();
      } catch (dialogError) {
        toastError(dialogError, 'Couldn’t open the watch question.');
        onClose();
      }
    }
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        margin: 0,
        padding: 0,
        border: 0,
        width: '100vw',
        height: '100vh',
        maxWidth: 'none',
        maxHeight: 'none',
        background: 'transparent',
        color: 'inherit',
        overflow: 'hidden',
      }}
      className="backdrop:bg-scrim-soft backdrop:backdrop-blur-md"
    >
      <div
        className="flex h-full w-full items-center justify-center p-4"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) dialogRef.current?.close();
        }}
      >
        <div
          role="document"
          aria-labelledby="episode-scope-title"
          className="glass-card animate-fade-in w-full max-w-sm space-y-5 rounded-card border-line bg-surface-sunken/90 p-6"
        >
          <div className="space-y-1">
            <h3 id="episode-scope-title" className="text-base font-bold text-ink">
              {isWatch ? 'Mark the earlier episodes too?' : 'Rewatch the earlier episodes too?'}
            </h3>
            <p className="text-micro font-semibold text-ink-muted">
              Episode {episodeNumber} · {seasonName}
            </p>
            <p className="text-xs leading-relaxed text-ink-muted">
              {isWatch
                ? `${previousCount} earlier ${earlierNoun} in ${seasonName} ${
                    previousCount === 1 ? 'isn’t' : 'aren’t'
                  } marked as watched yet.`
                : `${previousCount} earlier ${earlierNoun} in ${seasonName} ${
                    previousCount === 1 ? 'was' : 'were'
                  } watched too.`}
            </p>
          </div>

          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              autoFocus
              onClick={() => onChoose(true)}
              className="group flex w-full cursor-pointer items-center gap-3 rounded-card border border-accent-line bg-accent-bright/15 px-4 py-3 text-left transition-colors hover:bg-accent-bright/25"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-pill bg-accent-bright/20 text-accent-ink">
                {isWatch ? <IconChecks size={16} /> : <IconRotateClockwise size={16} />}
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-bold text-accent-tint">
                  {isWatch ? `Mark ${total} episodes` : `Rewatch ${total} episodes`}
                </span>
                <span className="block text-micro text-ink-muted">
                  {isWatch
                    ? `Episode ${episodeNumber} and the ${previousCount} earlier ${earlierNoun} that ${
                        previousCount === 1 ? 'isn’t' : 'aren’t'
                      } watched yet.`
                    : `Episode ${episodeNumber} and the ${previousCount} earlier ${earlierNoun} get a new watch each.`}
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => onChoose(false)}
              className="group flex w-full cursor-pointer items-center gap-3 rounded-card border border-line bg-surface-soft px-4 py-3 text-left transition-colors hover:border-line-strong hover:bg-surface-soft-hover"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-pill bg-surface-strong text-ink-secondary">
                <IconCircleDot size={16} />
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-bold text-ink">
                  {isWatch ? `Only Episode ${episodeNumber}` : 'Only this episode'}
                </span>
                <span className="block text-micro text-ink-muted">
                  Leave the earlier episodes untouched.
                </span>
              </span>
            </button>

            {!isWatch && (
              <button
                type="button"
                onClick={onMoreOptions}
                className="inline-flex cursor-pointer items-center gap-1.5 self-start text-micro font-semibold text-ink-muted transition-colors hover:text-ink"
              >
                <IconHistory size={12} aria-hidden />
                Unwatch or open the watch history
              </button>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="h-8 cursor-pointer rounded-control border border-line-control bg-surface-soft px-3 text-xs font-semibold text-ink-secondary transition-colors hover:bg-surface-soft-hover"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
};
