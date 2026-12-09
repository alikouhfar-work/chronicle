'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { IconTrash } from '@tabler/icons-react';
import { ActionButton } from '@/shared/ui/ActionButton';
import { ConfirmDialog, CONFIRM_CLOSE_ANIMATION_MS } from '@/shared/ui/ConfirmDialog';

/**
 * A confirmation you can actually open.
 *
 * The dialog is modal, so a static specimen would cover the gallery it is supposed
 * to document; the trigger is the specimen and the panel is the real component on
 * top of it. Confirm runs a short fake action so the pending state is visible.
 */
export const ShowcaseConfirmDialogSpecimen = () => {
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

  return (
    <>
      <ActionButton
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        icon={<IconTrash size={13} aria-hidden />}
        className="text-danger hover:bg-danger-soft inline-flex h-control items-center gap-1.5 rounded-control border border-danger/40 px-3.5 text-xs font-semibold transition-colors"
      >
        Delete something
      </ActionButton>

      <ConfirmDialog
        open={open}
        leaving={leaving}
        pending={pending}
        title="Delete this review?"
        description="The review and its replies are removed from the title. This cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Keep it"
        icon={IconTrash}
        onCancel={close}
        onConfirm={() => {
          setPending(true);
          timer.current = window.setTimeout(close, 900);
        }}
      />
    </>
  );
};
