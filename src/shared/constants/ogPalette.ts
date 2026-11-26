/**
 * The palette the Open Graph card is painted with.
 *
 * These are the *same values* as `--color-*` in `src/app/globals.css`, restated
 * as literals because `ImageResponse` renders through Satori, which does not
 * resolve CSS custom properties — `var(--color-accent)` inside an OG card
 * silently produces no paint at all. There is no way to share the token layer
 * with this renderer, so the values are mirrored here and `src/design.test.ts`
 * exempts this one file (it is the only place raw hex is legal besides the PWA
 * manifest, which the OS shell also reads outside CSS).
 *
 * If a brand value changes, change it here too — `src/ogCoverage.test.ts` asserts
 * this file exists and is used, so a refactor cannot quietly orphan it.
 */
export const OG_PALETTE = {
  canvas: '#0c0d12',
  surface: '#14151f',
  line: 'rgba(255,255,255,0.10)',
  ink: '#f4f4f5',
  inkMuted: '#a1a1aa',
  accent: '#a78bfa',
  accentFill: '#7c3aed',
  accentGlow: 'rgba(124,58,237,0.45)',
} as const;

/** `--font-display` is Space Grotesk; Satori falls back to the bundled sans. */
export const OG_CARD_SIZE = { width: 1200, height: 630 } as const;
