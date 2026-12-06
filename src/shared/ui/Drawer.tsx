'use client';

import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { IconX } from '@tabler/icons-react';
import { useHasHydrated } from '@/shared/hooks/useHasHydrated';
import { Avatar } from '@/shared/ui/Avatar';
import type { DrawerProps, DrawerSide } from '@/shared/types/drawer';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Where the panel sits and which way it slides.
 *
 * Kept as data rather than a chain of ternaries: every placement needs the same three
 * facts (the offscreen transform, the edge it docks to, the corner that stays square),
 * and writing them per-branch is how the first version ended up with a rounded corner
 * on a panel that touches the top edge.
 */
const PLACEMENT: Record<DrawerSide, { offscreen: string; dock: string; corner: string }> = {
  left: { offscreen: '-translate-x-full', dock: 'inset-y-0 left-0', corner: 'surface-docked-left' },
  right: { offscreen: 'translate-x-full', dock: 'inset-y-0 right-0', corner: 'surface-docked-right' },
  bottom: { offscreen: 'translate-y-full', dock: 'inset-x-0 bottom-0', corner: 'surface-docked-bottom' },
};

/**
 * A side panel over the page.
 *
 * Rendered through a portal for the same reason the command palette is: a fixed
 * overlay inside a `backdrop-blur` ancestor is clipped to that ancestor's box.
 *
 * ## Open and close are both transitions, which requires staying mounted
 *
 * The obvious shape — `if (!open) return null` — cannot animate. An element that is
 * removed from the DOM on the frame the flag flips has nothing to animate *out*, and
 * one that is created already in its final position has nothing to animate *in*:
 * measured on the first attempt, the panel's `left` was 0 on every frame of opening
 * and the whole thing vanished instantly on Escape.
 *
 * So the overlay is ALWAYS mounted (the caller decides that by mounting this
 * component) and `open` only changes classes. Both directions are then plain CSS
 * transitions, and no timer decides when the panel is gone — which is the failure mode
 * worth avoiding, because a `transitionend` that never fires (reduced motion, a hidden
 * ancestor) would strand a full-screen scrim over the page forever.
 *
 * The cost is one inert node in the document while closed, so it is made genuinely
 * inert: `pointer-events-none`, `aria-hidden`, and no `role`/`aria-modal` — a
 * permanently-present `role="dialog"` would tell assistive tech a dialog is open.
 *
 * Two behaviours are non-negotiable and both are the reason this is a component rather
 * than a div with classes:
 *
 *  - `aria-modal` is a promise that the rest of the page is inert. It is not, so Tab
 *    is trapped here; otherwise a Tab walk puts visible focus on a header control
 *    behind the scrim.
 *  - Escape closes, and focus returns to whatever opened it (the browser does this for
 *    a real dialog only if the opener still exists, so it is restored by hand).
 */
export const Drawer = ({
  open,
  onClose,
  label,
  title,
  description,
  children,
  footer,
  faceName,
  faceImage,
  side = 'left',
}: DrawerProps) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  /**
   * Mount the portal only after hydration.
   *
   * The overlay renders unconditionally so both directions can transition, so a bare
   * `typeof document === 'undefined'` guard in the render body would return nothing on
   * the server and an element on the client — for the same render. That is a hydration
   * mismatch, and it regenerated the whole page tree on the client. The palette gets
   * away with the guard because it is unmounted while closed, so it renders nothing on
   * both sides.
   */
  const hydrated = useHasHydrated();

  // The opener has to be captured before the portal takes focus, while it still has it.
  useEffect(() => {
    if (!open) return;
    openerRef.current = document.activeElement as HTMLElement | null;
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== 'Tab') return;

      const panel = panelRef.current;
      if (!panel) return;

      const stops = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
        (element) => element.offsetParent !== null,
      );
      const first = stops[0];
      const last = stops[stops.length - 1];
      if (!first || !last) return;

      // A panel with one stop has to hold focus itself: there is no second stop to
      // move to, so the browser would otherwise leave the dialog.
      if (first === last) {
        event.preventDefault();
        first.focus();
        return;
      }

      if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
        return;
      }

      if (event.shiftKey && (document.activeElement === first || document.activeElement === panel)) {
        event.preventDefault();
        last.focus();
      }
    };

    // A drawer over a scrolling page must not scroll the page behind it.
    const onScroll = (event: Event): void => {
      const panel = panelRef.current;
      if (panel && !panel.contains(event.target as Node)) event.preventDefault();
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('wheel', onScroll, { passive: false });
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('wheel', onScroll);
      openerRef.current?.focus?.();
    };
  }, [open, onClose]);

  if (!hydrated) return null;

  const placement = PLACEMENT[side];

  return createPortal(
    <div
      /* `pointer-events-none` while closed: the panel is offscreen but still painted,
         and a click must not land on a control the user cannot see. */
      className={`fixed inset-0 z-100 flex transition-[pointer-events] ${
        open ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
      aria-hidden={!open}
    >
      {/* The scrim fades and the panel slides on their own durations. One duration for
          both finished the fade before the panel had cleared its edge, which read as a
          flash rather than as a layer withdrawing. */}
      <div
        aria-hidden="true"
        /* The close handler lives HERE, on the scrim itself.
           It used to sit on the wrapper with `target === currentTarget`, on the theory
           that clicks would reach it — but the scrim is a child that covers the whole
           viewport, so every click on the backdrop landed on the scrim and the check was
           never true. Clicking outside the panel did nothing, which is the one thing
           people try first. */
        onMouseDown={onClose}
        className={`absolute inset-0 bg-scrim-strong/80 backdrop-blur-sm transition-opacity duration-200 ease-out ${
          open ? 'opacity-100' : 'opacity-0'
        }`}
      />

      <div
        ref={panelRef}
        {...(open ? { role: 'dialog', 'aria-modal': true, 'aria-label': label } : {})}
        className={`absolute ${placement.dock} ${
          side === 'bottom' ? 'max-h-[85vh] w-full' : 'h-full w-full max-w-[440px]'
        } ${placement.corner} flex flex-col overflow-hidden border border-line-strong bg-surface shadow-popover transform-gpu transition-transform duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] ${
          open ? 'translate-x-0 translate-y-0' : placement.offscreen
        }`}
        /* A press that starts in the panel and ends over the scrim must not dismiss it
           mid-selection, which is why the scrim's handler (not the wrapper's) decides and
           the panel stops propagation at its own boundary. */
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex shrink-0 items-start gap-3 border-b border-line px-4 py-3.5">
          {/* The subject's own face, so the panel says whose graph this is at a glance
              instead of asking the reader to parse an @handle. The fallback strips the
              `@`: `getMonogram('@demo')` reads the symbol as a word and yields "@D". */}
          {faceName !== undefined && (
            <Avatar
              name={faceName ?? description?.replace(/^@/, '') ?? title}
              image={faceImage ?? null}
              size="md"
            />
          )}
          <div className="min-w-0 flex-1">
            <p className="m-0 text-sm font-bold text-ink">{title}</p>
            {description && (
              <p className="m-0 mt-0.5 text-micro leading-[1.5] text-ink-subtle">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            tabIndex={open ? undefined : -1}
            className="grid size-8 shrink-0 place-items-center rounded-pill border border-line text-ink-muted transition-colors hover:border-line-strong hover:text-ink"
          >
            <IconX size={15} />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>

        {footer && (
          /* `flex`, because the footer's own content relies on `ml-auto` to push its
             total to the right. As a plain block, `ml-auto` does nothing and the two
             halves ran together as one sentence: "follow you back3 accounts". */
          <div className="flex shrink-0 items-center gap-3 border-t border-line bg-surface-sunken px-4 py-2.5 text-micro text-ink-subtle">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
};
