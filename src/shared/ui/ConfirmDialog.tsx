'use client';

import { useCallback, useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { IconAlertTriangle, IconLoader2 } from '@tabler/icons-react';
import type { ConfirmDialogProps } from '@/shared/types/confirmDialog';

/**
 * The close animation is a class on the outgoing element, so the component has to
 * outlive the click by the length of the fade. Kept as a named constant so a test
 * can advance the clock by exactly this much instead of guessing.
 */
export const CONFIRM_CLOSE_ANIMATION_MS = 150;

const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * A destructive confirmation. See `confirmDialog.ts` for why it portals, why it
 * stops propagation, and why Cancel holds focus.
 *
 * The panel is a decision, not a form: one icon tile naming the subject, the
 * question at the 16px title rank, one sentence of consequence, then a footer ruled
 * off from the copy with two equal halves. Cancel is the quiet control on a
 * hairline; the confirm is the only filled-danger fill in the product, so the
 * destructive choice is the one that looks different.
 */
export const ConfirmDialog = ({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel,
  pending,
  leaving,
  onCancel,
  onConfirm,
  icon: Icon = IconAlertTriangle,
  children,
}: ConfirmDialogProps) => {
  const cancelRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const descriptionId = useId();

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !pending) {
        onCancel();
        return;
      }

      // Focus stays inside the panel: it is modal, so Tab must not walk into the
      // page behind it. Two controls make this cheap, but the loop is written for
      // whatever a caller puts in `children`.
      if (event.key !== 'Tab' || !panelRef.current) return;
      const focusable = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    },
    [onCancel, pending],
  );

  useEffect(() => {
    if (!open) return;

    document.addEventListener('keydown', handleKeyDown);
    // Scroll lock: the dialog is modal, so the page behind it must not move.
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    cancelRef.current?.focus();

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, handleKeyDown]);

  if (!open) return null;

  return createPortal(
    <div
      role="alertdialog"
      aria-modal="true"
      aria-label={title}
      aria-describedby={descriptionId}
      className={`fixed inset-0 z-[100] flex items-center justify-center p-4 ${
        leaving ? 'animate-fade-out' : 'animate-fade-in'
      }`}
      onClick={(event) => {
        // Portal events bubble through the React tree, not the DOM: without this
        // a backdrop click reaches whatever card link surrounds the trigger.
        event.stopPropagation();
        if (!pending) onCancel();
      }}
    >
      <div className="absolute inset-0 bg-scrim-strong backdrop-blur-sm" />

      <div
        ref={panelRef}
        className={`relative w-full max-w-[26rem] overflow-hidden rounded-card border border-line bg-surface-raised shadow-popover ${
          leaving ? '' : 'animate-dialog-in'
        }`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start gap-3 p-5 sm:p-6">
          <span className="grid size-10 shrink-0 place-items-center rounded-xs border border-danger/30 bg-danger-soft text-danger">
            <Icon size={18} aria-hidden />
          </span>
          <div className="min-w-0 pt-0.5">
            <h2 className="text-base font-bold tracking-compact text-ink">{title}</h2>
            <p id={descriptionId} className="mt-1.5 text-sm leading-relaxed text-ink-muted">
              {description}
            </p>
          </div>
        </div>

        {children ? <div className="px-5 pb-5 sm:px-6">{children}</div> : null}

        <div className="grid grid-cols-2 gap-2 border-t border-line bg-surface-sunken/60 px-5 py-4 sm:px-6">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            disabled={pending}
            className="h-control cursor-pointer rounded-control border border-line-control bg-transparent px-4 text-xs font-semibold text-ink-secondary transition-colors hover:bg-surface-soft hover:text-ink disabled:cursor-wait disabled:opacity-60"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={pending}
            aria-busy={pending}
            className="h-control inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-control bg-danger px-4 text-xs font-bold text-canvas transition-colors hover:bg-danger/90 disabled:cursor-wait disabled:opacity-60"
          >
            {pending && (
              <IconLoader2 size={13} className="animate-spin motion-reduce:animate-none" aria-hidden />
            )}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
};
