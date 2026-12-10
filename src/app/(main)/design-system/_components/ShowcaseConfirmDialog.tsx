'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { IconTrash } from '@tabler/icons-react';
import { Button } from '@/shared/ui/Button';
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog';
import { CONFIRM_CLOSE_ANIMATION_MS } from '@/shared/constants/confirmDialog';
import type { ShowcaseConfirmDialogSpecimenProps } from '@/app/(main)/design-system/types';

/**
 * A confirmation you can actually open.
 *
 * The dialog is modal, so a static specimen would cover the gallery it is supposed
 * to document; the trigger is the specimen and the panel is the real component on
 * top of it. Confirm runs a short fake action so the pending state is visible.
 */
export const ShowcaseConfirmDialogSpecimen = ({
  variant = 'destructive',
}: ShowcaseConfirmDialogSpecimenProps) => {
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [pending, setPending] = useState(false);
  const timer = useRef<number | null>(null);

  const close = useCallback(() => {
    setLeaving(true);
    timer.current = window.setTimeout(() => {
      setOpen(false);
      setLeaving(false);
      setPending(false);
    }, CONFIRM_CLOSE_ANIMATION_MS);
  }, []);

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );

  const detail = variant === 'detail';

  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        variant="outline"
        tone="danger"
        icon={<IconTrash size={13} aria-hidden />}
      >
        {detail ? 'Delete a title with detail' : 'Delete something'}
      </Button>

      <ConfirmDialog
        open={open}
        leaving={leaving}
        pending={pending}
        title={detail ? 'Delete this title?' : 'Delete this review?'}
        description={
          detail
            ? 'This removes the title and everything tracked under it.'
            : 'The review and its replies are removed from the title. This cannot be undone.'
        }
        confirmLabel="Delete"
        cancelLabel="Keep it"
        icon={IconTrash}
        onCancel={close}
        onConfirm={() => {
          setPending(true);
          timer.current = window.setTimeout(close, 900);
        }}
      >
        {detail ? (
          <p className="rounded-xs border border-line bg-surface-soft px-2.5 py-2 text-micro text-ink-muted">
            Also removes <span className="font-semibold text-ink">2 reviews</span>, 8 watched
            episodes and the rating. The rewatch history is deleted too.
          </p>
        ) : null}
      </ConfirmDialog>
    </>
  );
};
