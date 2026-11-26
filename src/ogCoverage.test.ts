import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Share-card coverage.
 *
 * The failure this guards against is silent by nature: a page with no `og:` tags
 * still renders perfectly, so nothing draws attention to it until someone pastes
 * the link into Telegram and gets a bare URL. That is exactly how episode pages
 * and `/search/[mediaType]/[id]` shipped with zero Open Graph metadata while
 * being publicly readable by crawlers.
 *
 * These are static assertions over the source: they cannot prove the tags render
 * (that is verified against the live server), only that a route has not quietly
 * lost its metadata, which is the regression that actually happens.
 */

const ROOT = process.cwd();
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

/** Crawler-reachable pages: the proxy lets these through without a session. */
const CRAWLER_ROUTES = [
  ['src/app/(main)/library/[...slug]/page.tsx', '/library/[type]/[id]'],
  ['src/app/(main)/search/page.tsx', '/search'],
  ['src/app/(main)/search/[mediaType]/[id]/page.tsx', '/search/[mediaType]/[id]'],
  [
    'src/app/(main)/library/tv/[id]/episode/[episodeId]/page.tsx',
    '/library/tv/[id]/episode/[episodeId]',
  ],
] as const;

describe('open graph coverage', () => {
  it.each(CRAWLER_ROUTES)('%s sets openGraph and twitter metadata', (path) => {
    const source = read(path);
    expect(source).toContain('openGraph:');
    expect(source).toContain('twitter:');
    // An absolute share URL needs a base; without one Next emits a broken image
    // or a localhost URL that a crawler cannot reach.
    expect(source).toMatch(/metadataBase|getAppBaseUrl/);
  });

  it.each(CRAWLER_ROUTES)('%s sets a canonical URL', (path) => {
    // Two URLs serving identical content split link-preview stats and get one
    // of them treated as a duplicate by search engines.
    expect(read(path)).toContain('alternates:');
  });

  it('gives every crawler-reachable route an image', () => {
    // Each route either sets `openGraph.images` itself or inherits the root
    // `opengraph-image` file convention. A route that does neither unfurls blank.
    const hasRootImage = read('src/app/opengraph-image.tsx').length > 0;
    expect(hasRootImage).toBe(true);

    for (const [path, label] of CRAWLER_ROUTES) {
      const source = read(path);
      const setsOwnImage = source.includes('images:');
      expect(setsOwnImage, `${label} has neither its own images nor a root default`).toBe(true);
    }
  });

  it('sets an image on every route that declares its own openGraph', () => {
    // The trap that bit this change: the file convention only injects `og:image`
    // into a segment that does NOT declare `openGraph`. Declaring the block
    // replaces the inherited one instead of merging, so a page that builds its own
    // `openGraph` and omits `images` ships with no preview picture — even though
    // the root card exists and works everywhere else. `/search` did exactly that
    // in its no-query branch while its query branch had a poster.
    //
    // The check is per *block*, not per file: a page can have two branches where
    // only one sets an image, and a file-level `includes('images:')` passes
    // vacuously in exactly that case (proven by a negative control).
    const PAGES = [
      'src/app/(main)/search/page.tsx',
      'src/app/(main)/user/[username]/page.tsx',
      'src/app/(main)/library/[...slug]/page.tsx',
      'src/app/(main)/search/[mediaType]/[id]/page.tsx',
      'src/app/(main)/library/tv/[id]/episode/[episodeId]/page.tsx',
    ];

    /** Slice every `openGraph: { … }` object literal, by brace depth. */
    const openGraphBlocks = (source: string): string[] => {
      const blocks: string[] = [];
      const marker = 'openGraph: {';
      let from = source.indexOf(marker);

      while (from !== -1) {
        let depth = 0;
        let index = from + marker.length - 1; // sit on the opening brace
        for (; index < source.length; index += 1) {
          if (source[index] === '{') depth += 1;
          if (source[index] === '}') depth -= 1;
          if (depth === 0) break;
        }
        blocks.push(source.slice(from, index + 1));
        from = source.indexOf(marker, index);
      }

      return blocks;
    };

    const offenders = PAGES.flatMap((path) =>
      openGraphBlocks(read(path))
        .filter((block) => !block.includes('images:') && !block.includes('defaultOgImageUrl'))
        .map(() => path),
    );

    expect(offenders).toEqual([]);
  });

  it('keeps the root metadataBase so relative image paths resolve', () => {
    const layout = read('src/app/layout.tsx');
    expect(layout).toContain('metadataBase');
    expect(layout).toContain('openGraph');
  });

  it('lets crawlers fetch the generated metadata image without a session', () => {
    // An auth-gated `og:image` is a broken card: the crawler gets a 307 to /login
    // and no bitmap. The route is a generated image, never user data.
    //
    // This asserts the *call site*, not the declarations — an earlier version
    // matched `/opengraph-image/` anywhere in the file, which the doc comment
    // satisfies, so it stayed green with the allowlist removed.
    const proxy = read('src/proxy.ts');
    const gate = proxy.slice(proxy.indexOf('if (!userId)'));

    expect(gate).toContain('isPublicMetadataImage(pathname)');
  });

  it('declares PNG icons as image/png in the manifest', () => {
    // All four manifest icons are .png files that claimed `image/svg+xml`.
    const manifest = read('src/app/manifest.ts');
    expect(manifest).not.toContain('image/svg+xml');
    expect(manifest).toContain('image/png');
  });

  it('keeps the OG palette in sync with the token source', () => {
    // `ogPalette` mirrors `@theme` because Satori cannot resolve `var(--…)`.
    // Mirroring is exactly how values drift, so the mirror is checked: a brand
    // change that misses this file fails here instead of shipping a card in the
    // old palette.
    const globals = read('src/app/globals.css');
    const palette = read('src/shared/constants/ogPalette.ts');

    const pairs = [
      ['canvas', '--color-canvas'],
      ['surface', '--color-surface'],
      ['ink', '--color-ink'],
      ['inkMuted', '--color-ink-muted'],
      ['accent', '--color-accent-ink'],
      ['accentFill', '--color-accent'],
    ] as const;

    for (const [ogKey, token] of pairs) {
      const tokenValue = globals.match(new RegExp(`${token}:\\s*(#[0-9a-fA-F]{6})`))?.[1];
      const ogValue = palette.match(new RegExp(`${ogKey}:\\s*'(#[0-9a-fA-F]{6})'`))?.[1];

      expect(tokenValue, `${token} is missing from globals.css`).toBeTruthy();
      expect(ogValue, `ogPalette.${ogKey} is missing`).toBe(tokenValue);
    }
  });
});
