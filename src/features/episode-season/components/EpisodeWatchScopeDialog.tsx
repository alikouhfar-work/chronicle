'use client';

import { useEffect, useRef } from 'react';
import { IconChecks, IconCircleDot, IconHistory, IconRotateClockwise } from '@tabler/icons-react';
import type { EpisodeWatchScopeDialogProps } from '@/features/episode-season/types/episodeWatchScopeDialog';
import { toastError } from '@/shared/lib/toast';
import { Button } from '@/shared/ui/Button';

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
            <Button
              type="button"
              autoFocus
              variant="soft"
              tone="accent"
              onClick={() => onChoose(true)}
              className="group w-full items-center gap-3 rounded-card px-4 py-3 text-left"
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
            </Button>

            <Button
              type="button"
              variant="soft"
              tone="neutral"
              onClick={() => onChoose(false)}
              className="group w-full items-center gap-3 rounded-card px-4 py-3 text-left"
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
            </Button>

            {!isWatch && (
              <Button
                type="button"
                variant="link"
                tone="neutral"
                onClick={onMoreOptions}
                icon={<IconHistory size={12} aria-hidden />}
                className="self-start text-micro"
              >
                Unwatch or open the watch history
              </Button>
            )}
          </div>

          <div className="flex justify-end">
            <Button
              type="button"
              size="sm"
              variant="soft"
              tone="neutral"
              className="px-3"
              onClick={() => dialogRef.current?.close()}
            >
              Cancel
            </Button>
          </div>
        </div>
      </div>
    </dialog>
  );
};
