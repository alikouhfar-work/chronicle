'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { IconLoader2 } from '@tabler/icons-react';
import { PROFILE_SETTINGS_COPY } from '@/features/user/constants';
import type { ProfileSettingsAvatarCropProps } from '@/features/user/types/profileSettings';

/** The visible square, in CSS pixels. */
const VIEW = 256;
/** The stored portrait, in pixels. 2× the largest place one is drawn. */
const OUTPUT = 512;

type Offset = { x: number; y: number };

const clamp = (value: number, limit: number): number =>
  Math.min(Math.max(value, -limit), limit);

/**
 * A 1:1 crop, before anything leaves the browser.
 *
 * A profile portrait is displayed round, so the only honest question is which
 * square of the source becomes that circle. The square viewport pans and zooms
 * over the image rather than asking the user to type coordinates; the canvas at
 * the end renders exactly the pixels under the frame, so the preview cannot lie
 * about the result.
 *
 * Everything is derived from the natural size: `cover` is the zoom-1 scale (the
 * smallest scale where the image still fills the square), and the offsets are
 * clamped so an edge can never come inside the frame.
 */
export const ProfileSettingsAvatarCrop = ({
  file,
  pending = false,
  onCancel,
  onConfirm,
}: ProfileSettingsAvatarCropProps) => {
  const [url, setUrl] = useState<string | null>(null);
  const [source, setSource] = useState<HTMLImageElement | null>(null);
  const [failed, setFailed] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState<Offset>({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number; start: Offset } | null>(null);

  useEffect(() => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      setSource(image);
      setUrl(objectUrl);
    };
    image.onerror = () => setFailed(true);
    image.src = objectUrl;

    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  const cover = source
    ? Math.max(VIEW / source.naturalWidth, VIEW / source.naturalHeight)
    : 1;
  const scale = cover * zoom;
  const displayWidth = source ? source.naturalWidth * scale : VIEW;
  const displayHeight = source ? source.naturalHeight * scale : VIEW;
  const maxX = Math.max(0, (displayWidth - VIEW) / 2);
  const maxY = Math.max(0, (displayHeight - VIEW) / 2);

  const moveTo = useCallback(
    (next: Offset) => setOffset({ x: clamp(next.x, maxX), y: clamp(next.y, maxY) }),
    [maxX, maxY],
  );

  /**
   * The pan limits at a given zoom, computed before the zoom is applied so the
   * offset can be pulled inside the new frame in the same gesture — never in an
   * effect, which would render the new scale once with a stale offset.
   */
  const limitsFor = (nextZoom: number): Offset => {
    if (!source) return { x: 0, y: 0 };
    const nextScale = cover * nextZoom;
    return {
      x: Math.max(0, (source.naturalWidth * nextScale - VIEW) / 2),
      y: Math.max(0, (source.naturalHeight * nextScale - VIEW) / 2),
    };
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape' && !pending) onCancel();
    };
    document.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onCancel, pending]);

  const crop = (): void => {
    if (!source) return;
    const canvas = document.createElement('canvas');
    canvas.width = OUTPUT;
    canvas.height = OUTPUT;
    const context = canvas.getContext('2d');
    if (!context) return;

    // The source square under the frame, in source pixels: the visible square is
    // `VIEW / scale` wide, centred, then displaced by the pan.
    const size = VIEW / scale;
    const sx = (source.naturalWidth - size) / 2 - offset.x / scale;
    const sy = (source.naturalHeight - size) / 2 - offset.y / scale;

    context.drawImage(source, sx, sy, size, size, 0, 0, OUTPUT, OUTPUT);
    canvas.toBlob(
      (blob) => {
        if (blob) onConfirm(blob);
      },
      'image/jpeg',
      0.9,
    );
  };

  // Portalled to `document.body`: the settings page's masthead sits inside an
  // `animate-fade-in` article, and a transform on an ancestor makes it the
  // containing block for `position: fixed` — the dialog would centre on the card
  // instead of the viewport. A portal also takes it out of the masthead's grid,
  // where its fixed box would otherwise be clipped by the page column.
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Position your photo"
      className="fixed inset-0 z-[110] overflow-y-auto animate-fade-in"
    >
      <button
        type="button"
        aria-label="Close the crop dialog"
        tabIndex={-1}
        onClick={() => {
          if (!pending) onCancel();
        }}
        className="absolute inset-0 cursor-default bg-scrim-strong backdrop-blur-sm"
      />

      <div className="relative flex min-h-full flex-col p-4">
        <div className="animate-dialog-in m-auto w-full max-w-sm overflow-hidden rounded-card border border-line bg-surface-raised shadow-popover">
        <div className="space-y-4 p-5">
          <div>
            <h2 className="text-base font-bold tracking-compact text-ink">
              {PROFILE_SETTINGS_COPY.avatar.cropTitle}
            </h2>
            <p className="text-ink-muted mt-1 text-sm leading-relaxed">
              {PROFILE_SETTINGS_COPY.avatar.cropBody}
            </p>
          </div>

          <div className="flex justify-center">
            <div
              role="application"
              aria-label="Crop area — drag, or use the arrow keys to reposition"
              tabIndex={0}
              onKeyDown={(event) => {
                const step = 12;
                if (event.key === 'ArrowLeft') moveTo({ ...offset, x: offset.x + step });
                else if (event.key === 'ArrowRight') moveTo({ ...offset, x: offset.x - step });
                else if (event.key === 'ArrowUp') moveTo({ ...offset, y: offset.y + step });
                else if (event.key === 'ArrowDown') moveTo({ ...offset, y: offset.y - step });
                else return;
                event.preventDefault();
              }}
              onPointerDown={(event) => {
                event.currentTarget.setPointerCapture(event.pointerId);
                drag.current = { x: event.clientX, y: event.clientY, start: offset };
              }}
              onPointerMove={(event) => {
                const current = drag.current;
                if (!current) return;
                moveTo({
                  x: current.start.x + event.clientX - current.x,
                  y: current.start.y + event.clientY - current.y,
                });
              }}
              onPointerUp={() => {
                drag.current = null;
              }}
              onPointerCancel={() => {
                drag.current = null;
              }}
              className="relative shrink-0 cursor-grab touch-none overflow-hidden rounded-card bg-surface-sunken active:cursor-grabbing"
              style={{ width: VIEW, height: VIEW }}
            >
              {url && source ? (
                // A blob: URL of the file the user just picked. It exists only in
                // this tab, so there is nothing for the image optimizer to fetch.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={url}
                  alt=""
                  draggable={false}
                  className="pointer-events-none absolute top-1/2 left-1/2 max-w-none select-none"
                  style={{
                    width: displayWidth,
                    height: displayHeight,
                    transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))`,
                  }}
                />
              ) : (
                <span className="text-ink-subtle grid size-full place-items-center text-xs">
                  {failed ? 'That image could not be read.' : 'Loading…'}
                </span>
              )}

              {/* The round result, drawn over the square: what the frame holds is
                  what the avatar will show. */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 rounded-card ring-1 ring-line-strong ring-inset"
              />
              <span
                aria-hidden
                className="pointer-events-none absolute inset-3 rounded-pill ring-1 ring-line-strong"
              />
            </div>
          </div>

          <label className="flex items-center gap-3">
            <span className="text-ink-muted shrink-0 text-xs font-semibold">Zoom</span>
            <input
              type="range"
              min={1}
              max={3}
              step={0.01}
              value={zoom}
              onChange={(event) => {
                const nextZoom = Number(event.target.value);
                const limit = limitsFor(nextZoom);
                setZoom(nextZoom);
                setOffset((current) => ({
                  x: clamp(current.x, limit.x),
                  y: clamp(current.y, limit.y),
                }));
              }}
              className="accent-accent w-full cursor-pointer"
              aria-label="Zoom"
            />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2 border-t border-line bg-surface-sunken/60 px-5 py-4">
          <button
            type="button"
            onClick={onCancel}
            disabled={pending}
            className="h-control text-ink-secondary hover:text-ink cursor-pointer rounded-control border border-line-control bg-transparent px-4 text-xs font-semibold transition-colors hover:bg-surface-soft disabled:cursor-wait disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={crop}
            disabled={!source || pending}
            aria-busy={pending}
            className="h-control inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-control bg-accent px-4 text-xs font-bold text-on-accent shadow-glow transition-colors hover:bg-accent-bright disabled:cursor-wait disabled:opacity-60"
          >
            {pending && (
              <IconLoader2 size={13} className="animate-spin motion-reduce:animate-none" aria-hidden />
            )}
            {PROFILE_SETTINGS_COPY.avatar.usePhoto}
          </button>
        </div>
        </div>
      </div>
    </div>,
    document.body,
  );
};
