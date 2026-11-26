/**
 * The absolute URL of the default share card.
 *
 * `src/app/opengraph-image.tsx` only injects `og:image` into a segment that does
 * not declare its own `openGraph` object — a page returning `openGraph` replaces
 * the inherited block instead of merging with it, so the convention goes silent
 * there. Routes that set their own text must point at this explicitly.
 *
 * The path is the route-manifest entry Next generates for the file convention
 * (`.next/app-path-routes-manifest.json` → `/opengraph-image`), not a hashed URL,
 * and `src/proxy.ts` keeps it readable without a session so crawlers can fetch it.
 */
export const defaultOgImageUrl = (baseUrl: string): string => `${baseUrl}/opengraph-image`;

/** The card's dimensions, mirrored from `src/app/opengraph-image.tsx`. */
export const DEFAULT_OG_IMAGE_SIZE = { width: 1200, height: 630 } as const;
