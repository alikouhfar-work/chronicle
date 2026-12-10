'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { IconTrash } from '@tabler/icons-react';
import { deleteShowFromLibrary } from '@/features/show';
import type { LibraryMediaDeleteButtonProps } from '@/features/library/types/libraryMediaDeleteButton';
import { deleteMovieFromLibrary } from '@/features/movie';
import { useServerAction } from '@/shared/hooks/useServerAction';
import { IconButton } from '@/shared/ui/IconButton';
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog';
import { CONFIRM_CLOSE_ANIMATION_MS } from '@/shared/constants/confirmDialog';

/**
 * The card's destructive control, on the shared dialog.
 *
 * It used to carry its own portal, its own focus handling and its own soft-danger
 * buttons, which is how one product ended up with two confirmations that disagreed
 * about the shape of a confirmation. The trigger stays here; the dialog is
 * `ConfirmDialog`, so the wording, focus rule and filled-danger confirm are the
 * same ones the note and portrait confirmations use.
 */
export const LibraryMediaDeleteButton = ({
  mediaId,
  mediaType,
}: LibraryMediaDeleteButtonProps) => {
  const isSeries = mediaType === 'tv';
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const closeTimer = useRef<number | null>(null);
  const { execute: removeMedia, isPending } = useServerAction(
    isSeries ? deleteShowFromLibrary : deleteMovieFromLibrary,
    {
      successMessage: isSeries ? 'Series deleted from library' : 'Movie deleted from library',
      errorMessage: 'Couldn’t delete this title. Please try again.',
    },
  );

  const close = useCallback(() => {
    setLeaving(true);
    closeTimer.current = window.setTimeout(() => {
      setConfirmOpen(false);
      setLeaving(false);
    }, CONFIRM_CLOSE_ANIMATION_MS);
  }, []);

  useEffect(
    () => () => {
      if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    },
    [],
  );

  return (
    <>
      <IconButton
        onClick={(event) => {
          // The card is a link: the trigger must not navigate, and the dialog's
          // portal events still bubble through the React tree, which is why the
          // dialog itself also stops propagation.
          event.preventDefault();
          event.stopPropagation();
          setConfirmOpen(true);
        }}
        loading={isPending}
        icon={<IconTrash size={12} strokeWidth={2.6} />}
        aria-label="Remove from library"
        aria-haspopup="dialog"
        title="Remove from library"
        variant="outline"
        tone="danger"
        size="sm"
        className="bg-scrim backdrop-blur-md"
      />

      <ConfirmDialog
        open={confirmOpen}
        leaving={leaving}
        pending={isPending}
        title={`Remove this ${isSeries ? 'series' : 'movie'}?`}
        description={`${isSeries ? 'This series' : 'This movie'} and all of its tracking history are deleted permanently.`}
        confirmLabel="Delete"
        cancelLabel="Keep it"
        icon={IconTrash}
        onCancel={close}
        onConfirm={() => {
          close();
          removeMedia(mediaId);
        }}
      />
    </>
  );
};
