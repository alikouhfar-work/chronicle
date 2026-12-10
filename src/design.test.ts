import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Design-system guardrails (`docs/design-system.md`).
 *
 * The palette and the type scale drifted because nothing stopped them: by the time
 * the audit ran there were 97 arbitrary font sizes (9/10/11/13px), five radius
 * steps, and three colours for one status. These tests make the token layer the
 * only way in for *new* code, and ratchet the legacy debt so it can only shrink.
 *
 * Rules:
 *   1. No arbitrary type sizes — `text-[11px]` is not a scale, `text-micro` is.
 *   2. No raw palette families in components — `bg-zinc-800` is a primitive, not a
 *      role; the exception is poster artwork, which may use the neutral ramp.
 *   3. No raw hex in components — tokens own the values.
 *   4. Radii come from the scale (xs / control / card / pill).
 *   5. Removing the focus ring requires a replacement: `focus:outline-none` must be
 *      paired with `focus-visible:` (or a `focus-within:` ring on the wrapper).
 *   6. No raw `black`/`white` fills — `bg-scrim*` and `bg-selected` own those jobs.
 *   7. Elevation comes from the scale (card / panel / popover / glow).
 *   8. No deprecated `primary`/`secondary` aliases — they were removed.
 *   9. A control boundary uses `border-line-control`, never a decorative hairline.
 *  10. One menu implementation: no native `<select>`/`<option>`, and no hand-rolled
 *      `role="menu"` outside `shared/ui/Dropdown`.
 */

const SRC_ROOT = join(process.cwd(), 'src');

const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((entry) => {
    const fullPath = join(dir, entry);
    if (entry === 'node_modules' || entry === '.next') return [];
    return statSync(fullPath).isDirectory() ? walk(fullPath) : [fullPath];
  });

const toRepoPath = (file: string): string => relative(process.cwd(), file).split(sep).join('/');

const componentFiles = walk(SRC_ROOT).filter(
  (file) => (file.endsWith('.tsx') || file.endsWith('.ts')) && !file.includes('.test.'),
);

/** Poster artwork may use the neutral ramp: a gradient scrim is not UI chrome. */
const POSTER_FALLBACK_ALLOWED = [
  // Poster artwork: a title-derived gradient is an image placeholder, not chrome.
  'src/shared/lib/getGradientForTitle.ts',
  'src/infra/tmdb/images.ts',
];

const read = (file: string): string => readFileSync(file, 'utf8');

/**
 * Comments explain rules, and an explanation necessarily names them — the palette's
 * note about killing its outline contains the literal string `outline-none`. Matching
 * source without stripping comments therefore makes the guard fire on the
 * documentation of its own exception. This is the same trap the remote-image check
 * had, and it was a vacuous test there for exactly this reason.
 */
const stripComments = (source: string): string =>
  source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');

describe('design tokens', () => {
  it('uses the type scale, never an arbitrary size', () => {
    const offenders = componentFiles
      .filter((file) => /\btext-\[\d+(?:\.\d+)?(?:px|rem|em)\]/.test(read(file)))
      .map(toRepoPath);

    expect(offenders).toEqual([]);
  });

  it('keeps raw palette families out of components', () => {
    const families =
      'amber|rose|red|emerald|indigo|sky|violet|blue|teal|green|purple|fuchsia|pink|yellow|orange|slate|gray|neutral|stone|zinc';
    const pattern = new RegExp(
      `\\b(?:bg|text|border|ring|from|to|via|fill|stroke|shadow|divide|outline|decoration|caret|accent|placeholder)-(?:${families})-\\d{2,3}\\b`,
    );

    const offenders = componentFiles
      .filter((file) => !POSTER_FALLBACK_ALLOWED.includes(toRepoPath(file)))
      .filter((file) => pattern.test(read(file)))
      .map(toRepoPath);

    expect(offenders).toEqual([]);
  });

  it('keeps raw hex values out of components', () => {
    const offenders = componentFiles
      // themeColor / background_color are PWA manifest values read by the OS shell.
      // ogPalette mirrors `@theme` for Satori, which cannot resolve `var(--…)`.
      .filter((file) => {
        const path = toRepoPath(file);
        return (
          path !== 'src/app/layout.tsx' &&
          path !== 'src/app/manifest.ts' &&
          path !== 'src/shared/constants/ogPalette.ts'
        );
      })
      .filter((file) => /#[0-9a-fA-F]{6}\b/.test(read(file)))
      .map(toRepoPath);

    expect(offenders).toEqual([]);
  });

  it('uses the radius scale', () => {
    const offenders = componentFiles.filter((file) => {
      const source = read(file);
      const radii = [...source.matchAll(/\brounded(?:-[a-z0-9]+)?\b/g)].map((m) => m[0]);
      return radii.some(
        (utility) => !/^rounded(?:-(?:xs|control|card|pill|none))?$/.test(utility),
      );
    });

    expect(offenders.map(toRepoPath)).toEqual([]);
  });

  it('does not hand-roll a focus ring per component', () => {
    // Focus is one system, declared once in `globals.css`:
    //
    //     :focus-visible { outline: 2px solid var(--color-focus); offset 2px }
    //
    // Buttons, links and custom widgets get that ring. Text-entry controls do not —
    // a field already shows focus with its caret and its own border, and an outline
    // around a bordered 44px input reads as a box drawn around a box.
    //
    // Components had drifted into re-implementing focus: 23 sites carried
    // `focus:outline-none` plus a `focus-visible:ring-2 ring-accent/40` pair, and the
    // rings did not agree on colour, width or offset. The outline was therefore
    // suppressed on nearly every input, so keyboard focus depended on remembering the
    // ring, and each new control had to reproduce the ritual or look inconsistent.
    //
    // The rule now: a component carries NO focus utilities at all. The indicator
    // belongs to the stylesheet, which can apply it by element rather than by
    // memory. `focus:outline-none` must never reappear anywhere — it removes the
    // indicator and leaves nothing, which is a WCAG 2.4.7 failure.
    const FOCUS_UTILITY = /\b(?:focus|focus-visible|focus-within):(?:ring|outline|border)/;
    const offenders = componentFiles
      .filter((file) => FOCUS_UTILITY.test(stripComments(read(file))))
      .map(toRepoPath)
      .sort();

    expect(offenders).toEqual([]);
  });

  it('keeps a focus indicator on text-entry controls', () => {
    // Making the global outline apply to everything would put a ring on inputs;
    // removing it from everything would leave buttons with no focus state at all.
    // Both rules have to exist, and the input exception has to target the controls
    // that own a border rather than being a blanket `:focus-visible { outline: none }`.
    const globals = read(join(process.cwd(), 'src/app/globals.css'));

    expect(globals).toMatch(/:focus-visible\s*\{[^}]*outline:\s*2px solid var\(--color-focus\)/);
    expect(globals).toMatch(/:where\(input,\s*textarea,\s*select\):focus-visible\s*\{[^}]*outline:\s*none/);
  });

  it('uses the scrim and selected tokens instead of raw black/white fills', () => {
    // `bg-white` and `bg-black/60` were 66 sites: they re-invented the selected
    // state and the artwork scrim on every card. The raw keyword is now reserved
    // for the two files the guardrail already exempts (PWA manifest values).
    const pattern = /\b(?:bg|border|ring)-(?:black|white)(?:\/\d+|\[\d*\.?\d+\])?(?![\w-])/;
    const offenders = componentFiles
      .filter((file) => !POSTER_FALLBACK_ALLOWED.includes(toRepoPath(file)))
      .filter((file) => pattern.test(read(file)))
      .map(toRepoPath)
      .sort();

    expect(offenders).toEqual([]);
  });

  it('takes elevation from the scale, never a Tailwind shadow step', () => {
    // `shadow-2xl` was 29 sites and silently lost to `.glass-card`'s unlayered
    // box-shadow on 23 of them — dead classes that made the scale look used.
    const pattern = /\bshadow-(?:2xl|xl|lg|md|sm|inner)(?![\w-])/;
    const offenders = componentFiles
      .filter((file) => !POSTER_FALLBACK_ALLOWED.includes(toRepoPath(file)))
      .filter((file) => pattern.test(read(file)))
      .map(toRepoPath)
      .sort();

    expect(offenders).toEqual([]);
  });

  it('does not reference the removed primary/secondary aliases', () => {
    const pattern = /\b(?:bg|text|border|ring|from|via|to|fill|stroke|shadow)-(?:primary|secondary)(?:-dark)?(?![\w-])/;
    const offenders = componentFiles
      .filter((file) => pattern.test(read(file)))
      .map(toRepoPath)
      .sort();

    expect(offenders).toEqual([]);
  });

  it('keeps a control boundary on line-control, not a decorative hairline', () => {
    // WCAG 1.4.11: the boundary of an input must clear 3:1. `line` is a 10%
    // hairline (~1.1:1) and is for separation only. A form element styled with
    // `border-line` is indistinguishable from a card and fails the check.
    //
    // The className trails the tag by several lines (value, onChange, …), so the
    // slice runs from the tag to the *next* element rather than a fixed window.
    // Two earlier versions passed while the control was broken; both were caught
    // by the negative control below, which is why it exists.
    const offenders = componentFiles.flatMap((file) => {
      const source = read(file);
      const tag = /<(?:input|select|textarea)\b/g;
      const found: string[] = [];

      for (const match of source.matchAll(tag)) {
        const start = match.index ?? 0;
        const nextElement = source.indexOf('<', start + 1);
        const tagSource = source.slice(start, nextElement === -1 ? undefined : nextElement);
        const usesHairline = /\bborder-line(?!-)/.test(tagSource);
        const usesControl = /\bborder-line-control\b/.test(tagSource);
        if (usesHairline && !usesControl) {
          const line = source.slice(0, start).split('\n').length;
          found.push(`${toRepoPath(file)}:${line}`);
        }
      }

      return found;
    });

    expect(offenders).toEqual([]);
  });
});

describe('menus', () => {
  it('never uses a native select', () => {
    const offenders = componentFiles
      .filter((file) => file.endsWith('.tsx'))
      .filter((file) => {
        const source = stripComments(read(file));
        return /<select\b/.test(source) || /<option\b/.test(source);
      })
      .map(toRepoPath);

    // A native select cannot carry the product's menu panel, its danger tone or its
    // row focus ring; every choice menu is `shared/ui/Dropdown`.
    expect(offenders, `use shared/ui/Dropdown instead of <select>: ${offenders.join(', ')}`).toEqual(
      [],
    );
  });

  it('keeps one menu implementation', () => {
    const allowed = new Set(['src/shared/ui/Dropdown.tsx']);
    const offenders = componentFiles
      .filter((file) => {
        const source = stripComments(read(file));
        return /role="menu"/.test(source);
      })
      .map(toRepoPath)
      .filter((file) => !allowed.has(file));

    // A bespoke `role="menu"` re-implements arrows, Home/End, Escape and focus
    // return — usually slightly differently. Compose `Dropdown` instead.
    expect(offenders, `hand-rolled menus: ${offenders.join(', ')}`).toEqual([]);
  });
});

/**
 * An image must never be able to cost the route, and it must never be able to
 * disappear behind the optimizer's deadline.
 *
 * `next/image`'s optimizer is the one code path that THROWS when a remote host is not
 * allow-listed, and the throw lands in the route's error boundary — a missing portrait
 * blanked the whole dashboard. It is also a server-side fetch with a hardcoded 7000ms
 * abort (`next/dist/server/image-optimizer.js`), while the image proxy's cold-cache
 * responses regularly take longer: measured 504s at 7.01s for four of eleven w500
 * posters that the same proxy served to curl in 0.4s, which the browser reported as
 * `net::ERR_FAILED`.
 *
 * Remote artwork is untrusted in a way local assets are not: the CDN can be blocked,
 * swapped, or proxied, and none of those may become a page-level failure or a
 * sometimes-broken poster. Every remote `<Image>` therefore bypasses the optimizer.
 *
 * The rule keys off the tag, not a file list: a `src` built from an expression is
 * remote by construction (every one in this app is a TMDB/proxy URL), while
 * `src="/icons/logo.png"` is a local import Next can optimise safely. A
 * hand-maintained list would have missed `MediaPosterImage`, whose tag renders a
 * variable and so never contained `getTmdbImageUrl` for the old rule to match.
 */
describe('remote images', () => {
  it('never route remote artwork through the optimizer', () => {
    const offenders = componentFiles.flatMap((file) => {
      const source = read(file);
      // Comments stripped first: a comment that *mentions* `unoptimized` (explaining
      // why the attribute is there) must not satisfy the attribute's own check. This
      // guardrail passed with a violation injected until the strip went in.
      const code = source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      const tags = [...code.matchAll(/<Image\b[^>]*>/gs)].map((m) => m[0]);
      const isBypassed = (tag: string): boolean =>
        /\bunoptimized(?:=\{true\})?[\s/>]/.test(tag) && !/\bunoptimized=\{false\}/.test(tag);
      return tags
        .filter((tag) => /\bsrc=\{/.test(tag) && !isBypassed(tag))
        .map((tag) => `${toRepoPath(file)}: ${tag.replace(/\s+/g, ' ').slice(0, 70)}`);
    });

    expect(offenders).toEqual([]);
  });
});
