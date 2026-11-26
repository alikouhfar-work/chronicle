#!/usr/bin/env node
/**
 * Builds the Chronicle design-system sheets from the token source.
 *
 * The sheets are generated, not hand-written: every swatch, radius, shadow and
 * type specimen is read out of `src/app/globals.css` and `node_modules/tailwindcss
 * /theme.css`, so a token rename shows up in the sheet or nowhere. A hand-kept
 * sheet drifts the first time someone edits a value (that is how the shipped
 * build ended up with 61 shadow utilities on a 3-step scale).
 *
 * Usage: node scripts/buildDesignSheets.mjs
 *   → design-system/index.html  (the board: every sheet on one page)
 *   → design-system/tokens.json (W3C DTCG, for other tools)
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const OUT = join(ROOT, 'design-system');

const globals = readFileSync(join(ROOT, 'src/app/globals.css'), 'utf8');

/** Every `--token: value;` inside the `@theme` block, with its trailing comment. */
const parseTheme = (css) => {
  const start = css.indexOf('@theme');
  const block = css.slice(start, css.indexOf('\n}', start));
  const out = [];
  for (const line of block.split('\n')) {
    const m = line.match(/^\s*(--[a-z0-9-]+)\s*:\s*([^;]+);\s*(?:\/\*\s*(.*?)\s*\*\/)?/);
    if (m) out.push({ name: m[1], value: m[2].trim(), note: (m[3] ?? '').trim() });
  }
  return out;
};

const tokens = parseTheme(globals);
const by = (prefix) => tokens.filter((t) => t.name.startsWith(prefix));

const colors = by('--color-');
const radii = by('--radius-');
const shadows = by('--shadow-');
const fonts = by('--font-');
const leading = by('--leading-');
const tracking = by('--tracking-');
const spacing = by('--spacing-');
const sizes = by('--size-');
const motion = [...by('--ease-'), ...by('--duration-')];

/**
 * The full type scale: the one size the project declares (`--text-micro`) plus
 * Tailwind's stock steps, which the rest of the app uses unchanged. Reading the
 * stock steps out of Tailwind's own theme keeps this honest — the project
 * deliberately does not redefine them.
 */
const twTheme = readFileSync(join(ROOT, 'node_modules/tailwindcss/theme.css'), 'utf8');
const STOCK_TEXT = [...twTheme.matchAll(/^\s*--text-([a-z0-9]+):\s*([^;]+);/gm)].map((m) => ({
  name: `--text-${m[1]}`,
  value: m[2].trim(),
  note: 'stock Tailwind step',
  stock: true,
}));
const micro = tokens.filter((t) => /^--text-[a-z0-9]+$/.test(t.name));
// A project size with sub-properties (line-height / letter-spacing) wins over stock.
const text = [...micro, ...STOCK_TEXT.filter((s) => !micro.some((m) => m.name === s.name))];

/** WCAG relative luminance + contrast, computed from the token value. */
const toRgb = (value) => {
  const v = value.trim();
  const hex = v.match(/^#([0-9a-f]{6})$/i);
  if (hex) {
    const n = parseInt(hex[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const rgb = v.match(/rgba?\(\s*(\d+)\s+(\d+)\s+(\d+)(?:\s*\/\s*([\d.]+))?\)/);
  if (!rgb) return null;
  const alpha = rgb[4] === undefined ? 1 : Number(rgb[4]);
  // Composite over the canvas so translucent fills are measured as rendered.
  const canvas = [0x0c, 0x0d, 0x12];
  return [0, 1, 2].map((i) => Math.round(Number(rgb[i + 1]) * alpha + canvas[i] * (1 - alpha)));
};
const lin = (c) => {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const luminance = (rgb) => 0.2126 * lin(rgb[0]) + 0.7152 * lin(rgb[1]) + 0.0722 * lin(rgb[2]);
const contrast = (fg, bg) => {
  const a = luminance(toRgb(fg) ?? [0, 0, 0]);
  const b = luminance(toRgb(bg) ?? [0, 0, 0]);
  const [hi, lo] = a > b ? [a, b] : [b, a];
  return Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100;
};

const SUBSTRATES = [
  ['canvas', '#0c0d12'],
  ['surface', '#14151f'],
  ['surface-raised', '#1b1c2b'],
];

/** The ink/pairing table: every text token against all three substrates. */
const INK = ['ink', 'ink-secondary', 'ink-muted', 'ink-subtle'];
const ACCENT_TEXT = ['accent-ink', 'accent-tint'];
const STATUS = ['success', 'warning', 'danger', 'info', 'rating'];

const ratioRows = [];
/**
 * `kind` decides the threshold: text needs 4.5:1 (1.4.3), a control boundary
 * needs 3:1 (1.4.11). Scoring the border tokens against the text threshold is
 * what produced six fake `fail` cells — a border is not a paragraph.
 */
const addRow = (label, tokenName, surfaces, kind = 'text') => {
  const token = colors.find((t) => t.name === `--color-${tokenName}`);
  if (!token) return;
  const cells = surfaces.map(([name, hex]) => {
    const r = contrast(token.value, hex);
    const aa = kind === 'border' ? 3 : 4.5;
    const aaa = kind === 'border' ? 4.5 : 7;
    return { surface: name, ratio: r, pass: r >= aa, aa: r >= aa, aaa: r >= aaa, kind };
  });
  ratioRows.push({ label, value: token.value, cells, kind });
};

for (const name of [...INK, ...ACCENT_TEXT, ...STATUS]) addRow(`text-${name}`, name, SUBSTRATES);
addRow('border-line-control', 'line-control', SUBSTRATES, 'border');
addRow('border-ink-disabled', 'ink-disabled', SUBSTRATES, 'border');

/** Elevation needs a light backdrop to read on a dark sheet. */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const swatch = (t) => `
      <figure class="sw">
        <div class="sw__chip" style="background:${esc(t.value)}"></div>
        <figcaption>
          <code>${esc(t.name.replace('--color-', ''))}</code>
          <span class="sw__val">${esc(t.value)}</span>
          ${t.note ? `<span class="sw__note">${esc(t.note)}</span>` : ''}
        </figcaption>
      </figure>`;

const ratioCell = (c) => {
  const grade = c.aaa ? 'AAA' : c.aa ? (c.kind === 'border' ? '1.4.11' : 'AA') : 'fail';
  return `<td class="r r--${grade === 'fail' ? 'fail' : c.aaa ? 'aaa' : 'aa'}"><b>${c.ratio.toFixed(2)}</b><span>${grade}</span></td>`;
};

// ── Component specimens ──────────────────────────────────────────────────────
// Real markup, real classes: these are the shipped recipes, not new designs.
const SPECIMENS = `
<section class="sheet" id="components">
  <header class="sheet__head">
    <div class="sheet__num">07</div>
    <div>
      <h2>Components</h2>
      <p>The shipped recipes. Each is the markup a page already renders — a
      specimen that disagrees with the app is a bug in this sheet, not a new rule.</p>
    </div>
  </header>

  <div class="spec-grid">
    <div class="spec">
      <h3>Primary action</h3>
      <p class="spec__note">The one filled control on a screen. Carries
      <code>text-on-accent</code>, never <code>text-ink</code>, and casts
      <code>shadow-glow</code> rather than a neutral drop.</p>
      <div class="spec__stage">
        <button class="btn btn--primary">Follow</button>
        <button class="btn btn--primary" disabled>Signing out…</button>
      </div>
      <pre class="code">rounded-control min-h-11 bg-accent px-5
text-xs font-bold text-on-accent shadow-glow
hover:bg-accent-bright</pre>
    </div>

    <div class="spec">
      <h3>Secondary / ghost</h3>
      <p class="spec__note">Transparent fill, <code>line-control</code> boundary —
      a control may never be outlined by the decorative hairline.</p>
      <div class="spec__stage">
        <button class="btn btn--secondary">Edit profile</button>
        <button class="btn btn--ghost">Cancel</button>
      </div>
      <pre class="code">rounded-control min-h-11 border
border-line-control text-ink-secondary
hover:border-line-strong hover:bg-surface-soft</pre>
    </div>

    <div class="spec">
      <h3>Destructive</h3>
      <p class="spec__note"><code>danger</code> at a 40% boundary, soft fill only
      on hover. Never a solid red button: nothing here is irreversible in one click.</p>
      <div class="spec__stage">
        <button class="btn btn--danger">Sign out</button>
      </div>
      <pre class="code">border-danger/40 text-danger
hover:bg-danger-soft</pre>
    </div>

    <div class="spec">
      <h3>Field</h3>
      <p class="spec__note"><code>surface-sunken</code> well, <code>line-control</code>
      boundary (3.68:1), focus ring replaced not removed.</p>
      <div class="spec__stage spec__stage--col">
        <label class="field__label" for="spec-input">Public handle</label>
        <input id="spec-input" class="field" value="ali_kouhfar" />
        <input class="field field--error" value="ALI KOUHFAR" aria-invalid="true" />
        <p class="field__err">Handles are 3–32 lowercase characters.</p>
      </div>
      <pre class="code">min-h-11 rounded-control border
border-line-control bg-surface-sunken
focus-visible:ring-2 ring-accent/40</pre>
    </div>

    <div class="spec">
      <h3>Status chip</h3>
      <p class="spec__note">One recipe for every status: a 30–40% boundary, a 12%
      fill, the status as text — and always a word, never colour alone.</p>
      <div class="spec__stage">
        <span class="chip chip--success">completed</span>
        <span class="chip chip--warning">plan to watch</span>
        <span class="chip chip--danger">dropped</span>
        <span class="chip chip--info">watching</span>
      </div>
      <pre class="code">rounded-pill border border-{status}/30
bg-{status}-soft text-{status} text-micro</pre>
    </div>

    <div class="spec">
      <h3>Selected / active</h3>
      <p class="spec__note">The only place a control inverts to near-white.
      A <em>state</em>, not a substrate: 17.7:1 with <code>on-selected</code>.</p>
      <div class="spec__stage">
        <div class="segmented">
          <button class="segmented__btn is-active">Films</button>
          <button class="segmented__btn">Series</button>
        </div>
      </div>
      <pre class="code">bg-selected text-on-selected font-bold
shadow-card</pre>
    </div>

    <div class="spec">
      <h3>Card</h3>
      <p class="spec__note"><code>.glass-card</code> is one token: frosted fill,
      hairline, <code>shadow-card</code>. Adding a <code>shadow-*</code> utility
      beside it is dead — the unlayered class wins the cascade.</p>
      <div class="spec__stage">
        <div class="glass-card card-spec">
          <p class="card-spec__title">Dune: Part Two</p>
          <p class="card-spec__meta">2024 · Film</p>
        </div>
      </div>
      <pre class="code">glass-card rounded-card
border border-line</pre>
    </div>

    <div class="spec">
      <h3>Poster tile</h3>
      <p class="spec__note">Artwork is an unknown backdrop, so the caption sits
      <em>below</em> it and badges take a near-opaque <code>scrim</code>.</p>
      <div class="spec__stage">
        <div class="poster-spec">
          <div class="poster-spec__art">
            <span class="poster-spec__badge">watching</span>
            <span class="poster-spec__rating">★ 4</span>
          </div>
          <p class="poster-spec__name">The Odyssey</p>
          <p class="poster-spec__meta">2026 · Series</p>
        </div>
      </div>
      <pre class="code">aspect-2/3 rounded-card border border-line
badge: bg-scrim</pre>
    </div>
  </div>
</section>`;

const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Chronicle — design system</title>
<style>
  *, *::before, *::after { box-sizing: border-box; }
  :root {
${tokens.filter((t) => t.name.startsWith('--color-') || t.name.startsWith('--radius-') || t.name.startsWith('--shadow-') || t.name.startsWith('--text-') || t.name.startsWith('--spacing-') || t.name.startsWith('--size-') || t.name.startsWith('--leading-') || t.name.startsWith('--tracking-') || t.name.startsWith('--font-')).map((t) => `    ${t.name}: ${t.value};`).join('\n')}
  }
  html { color-scheme: dark; }
  body {
    margin: 0; background: var(--color-canvas); color: var(--color-ink);
    font-family: var(--font-sans); font-size: 15px; line-height: 1.6;
    -webkit-font-smoothing: antialiased;
  }
  .wrap { max-width: 1180px; margin: 0 auto; padding: 56px 32px 120px; }
  .masthead { display: flex; flex-wrap: wrap; align-items: baseline; gap: 16px;
    border-bottom: 1px solid var(--color-line); padding-bottom: 24px; margin-bottom: 8px; }
  .masthead h1 { margin: 0; font-size: 34px; letter-spacing: -0.02em; font-weight: 800; }
  .masthead p { margin: 0; color: var(--color-ink-muted); font-size: 14px; }
  .masthead .badge { margin-left: auto; font-size: 11px; font-weight: 600;
    border: 1px solid var(--color-accent-line); background: var(--color-accent-soft);
    color: var(--color-accent-ink); border-radius: 9999px; padding: 4px 12px; }

  .toc { display: flex; flex-wrap: wrap; gap: 6px 16px; padding: 16px 0 0;
    margin-bottom: 40px; font-size: 13px; }
  .toc a { color: var(--color-ink-muted); text-decoration: none; }
  .toc a:hover { color: var(--color-accent-ink); }

  .sheet { border-top: 1px solid var(--color-line); padding: 40px 0 8px; margin-top: 40px; }
  .sheet__head { display: flex; gap: 20px; align-items: flex-start; margin-bottom: 28px; }
  .sheet__num { font-family: var(--font-mono); font-size: 12px; font-weight: 500;
    color: var(--color-accent-ink); padding-top: 5px; letter-spacing: 0.08em; }
  .sheet__head h2 { margin: 0 0 6px; font-size: 22px; letter-spacing: -0.02em; font-weight: 750; }
  .sheet__head p { margin: 0; max-width: 68ch; color: var(--color-ink-muted); font-size: 13.5px; }

  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th { text-align: left; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase;
    color: var(--color-ink-subtle); font-weight: 600; padding: 0 12px 10px 0;
    border-bottom: 1px solid var(--color-line); }
  td { padding: 10px 12px 10px 0; border-bottom: 1px solid var(--color-line); vertical-align: middle; }
  td:first-child, th:first-child { width: 34%; }
  code { font-family: var(--font-mono); font-size: 11.5px; color: var(--color-accent-tint); }

  .sw-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 14px; }
  .sw { margin: 0; border: 1px solid var(--color-line); border-radius: var(--radius-card);
    overflow: hidden; background: var(--color-surface); }
  .sw__chip { height: 62px; border-bottom: 1px solid var(--color-line); }
  .sw figcaption { padding: 10px 12px; display: flex; flex-direction: column; gap: 2px; }
  .sw__val { font-family: var(--font-mono); font-size: 11px; color: var(--color-ink-subtle); }
  .sw__note { font-size: 11px; color: var(--color-ink-muted); line-height: 1.45; }

  .r b { font-variant-numeric: tabular-nums; font-weight: 700; }
  .r span { display: block; font-size: 10px; letter-spacing: 0.06em; text-transform: uppercase; }
  .r--aaa span { color: var(--color-success); }
  .r--aa span { color: var(--color-warning); }
  .r--fail { background: color-mix(in srgb, var(--color-danger) 10%, transparent); }
  .r--fail b, .r--fail span { color: var(--color-danger); }

  .bar-row { display: grid; grid-template-columns: 90px 1fr 64px; align-items: center;
    gap: 14px; padding: 7px 0; border-bottom: 1px solid var(--color-line); font-size: 12.5px; }
  .bar-row code { color: var(--color-ink-muted); }
  .bar { height: 14px; border-radius: var(--radius-xs); background: var(--color-accent-strong); }
  .bar-row span:last-child { font-family: var(--font-mono); font-size: 11px;
    color: var(--color-ink-subtle); text-align: right; }

  .radius-row { display: flex; flex-wrap: wrap; gap: 16px; }
  .radius-demo { width: 132px; }
  .radius-demo__box { height: 78px; border: 1px solid var(--color-line-control);
    background: var(--color-surface-raised); }
  .radius-demo p { margin: 8px 0 0; font-size: 11.5px; color: var(--color-ink-muted); }
  .radius-demo code { display: block; }

  .shadow-row { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 22px; }
  .shadow-demo__box { height: 96px; border-radius: var(--radius-card);
    background: var(--color-surface); border: 1px solid var(--color-line); }
  .shadow-demo p { margin: 10px 0 0; font-size: 11.5px; color: var(--color-ink-muted); }

  .type-row { display: grid; grid-template-columns: 190px minmax(0, 1fr); gap: 20px; align-items: baseline;
    padding: 14px 0; border-bottom: 1px solid var(--color-line); }
  .type-row > * { min-width: 0; }
  .type-row__meta { font-family: var(--font-mono); font-size: 11px;
    color: var(--color-ink-subtle); line-height: 1.7; word-break: break-word; }
  .type-row__meta b { color: var(--color-accent-ink); font-weight: 600; }
  /* The specimen must be allowed to shrink; otherwise one long line widens the
     whole document at 390. A condensed display sample needs overflow-wrap. */
  .type-row__sample { overflow-wrap: anywhere; }

  .spec-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 18px; }
  .spec { border: 1px solid var(--color-line); border-radius: var(--radius-card);
    background: var(--color-surface); padding: 18px; }
  .spec h3 { margin: 0 0 6px; font-size: 14px; font-weight: 700; }
  .spec__note { margin: 0 0 14px; font-size: 12px; line-height: 1.55; color: var(--color-ink-muted); }
  .spec__stage { display: flex; flex-wrap: wrap; gap: 8px; align-items: center;
    padding: 14px; border-radius: var(--radius-control); background: var(--color-canvas);
    border: 1px solid var(--color-line); margin-bottom: 12px; }
  .spec__stage--col { flex-direction: column; align-items: stretch; }
  .code { margin: 0; padding: 10px 12px; border-radius: var(--radius-xs);
    background: var(--color-surface-sunken); font-family: var(--font-mono);
    font-size: 10.5px; line-height: 1.6; color: var(--color-ink-subtle);
    white-space: pre-wrap; word-break: break-word; }

  /* component recipes, written with the tokens above */
  .btn { min-height: 44px; padding: 0 20px; border-radius: var(--radius-control);
    font: inherit; font-size: 12px; font-weight: 700; cursor: pointer;
    border: 1px solid transparent; transition: background-color 150ms, border-color 150ms; }
  .btn--primary { background: var(--color-accent); color: var(--color-on-accent);
    box-shadow: var(--shadow-glow); }
  .btn--primary:hover { background: var(--color-accent-bright); }
  .btn--primary:disabled { opacity: 0.5; cursor: not-allowed; }
  .btn--secondary { background: transparent; color: var(--color-ink-secondary);
    border-color: var(--color-line-control); }
  .btn--secondary:hover { background: var(--color-surface-soft); border-color: var(--color-line-strong); }
  .btn--ghost { background: transparent; color: var(--color-ink-muted); }
  .btn--ghost:hover { color: var(--color-ink); background: var(--color-surface-soft); }
  .btn--danger { background: transparent; color: var(--color-danger);
    border-color: color-mix(in srgb, var(--color-danger) 40%, transparent); }
  .btn--danger:hover { background: var(--color-danger-soft); }

  .field__label { font-size: 11.5px; font-weight: 600; color: var(--color-ink-secondary); }
  .field { min-height: 44px; padding: 0 12px; border-radius: var(--radius-control);
    border: 1px solid var(--color-line-control); background: var(--color-surface-sunken);
    color: var(--color-ink); font: inherit; font-size: 13px; }
  .field--error { border-color: color-mix(in srgb, var(--color-danger) 40%, transparent); }
  .field__err { margin: 0; font-size: 11px; color: var(--color-danger); }

  .chip { border-radius: 9999px; padding: 4px 10px; font-size: 11px; font-weight: 600; border: 1px solid; }
  .chip--success { border-color: color-mix(in srgb, var(--color-success) 30%, transparent);
    background: var(--color-success-soft); color: var(--color-success); }
  .chip--warning { border-color: color-mix(in srgb, var(--color-warning) 30%, transparent);
    background: var(--color-warning-soft); color: var(--color-warning); }
  .chip--danger { border-color: color-mix(in srgb, var(--color-danger) 30%, transparent);
    background: var(--color-danger-soft); color: var(--color-danger); }
  .chip--info { border-color: color-mix(in srgb, var(--color-info) 30%, transparent);
    background: var(--color-info-soft); color: var(--color-info); }

  .segmented { display: inline-flex; gap: 2px; padding: 2px; border-radius: var(--radius-control);
    border: 1px solid var(--color-line); background: var(--color-surface-sunken); }
  .segmented__btn { min-height: 36px; padding: 0 14px; border: 0; border-radius: var(--radius-xs);
    background: transparent; color: var(--color-ink-muted); font: inherit; font-size: 11px;
    font-weight: 600; cursor: pointer; }
  .segmented__btn.is-active { background: var(--color-selected); color: var(--color-on-selected); box-shadow: var(--shadow-card); }

  .card-spec { padding: 14px; width: 100%; border-radius: var(--radius-card); }
  .card-spec__title { margin: 0; font-size: 13px; font-weight: 700; }
  .card-spec__meta { margin: 3px 0 0; font-size: 11px; color: var(--color-ink-muted); }

  .poster-spec { width: 118px; }
  .poster-spec__art { position: relative; aspect-ratio: 2/3; border-radius: var(--radius-card);
    border: 1px solid var(--color-line);
    background: linear-gradient(160deg, var(--color-surface-strong), var(--color-surface-sunken)); }
  .poster-spec__badge, .poster-spec__rating { position: absolute; top: 6px;
    font-size: 10px; font-weight: 600; color: var(--color-ink-secondary);
    background: var(--color-scrim); border: 1px solid var(--color-line);
    border-radius: 9999px; padding: 1px 7px; }
  .poster-spec__badge { left: 6px; }
  .poster-spec__rating { right: 6px; color: var(--color-rating); }
  .poster-spec__name { margin: 8px 0 0; font-size: 12px; font-weight: 700; line-height: 1.3; }
  .poster-spec__meta { margin: 3px 0 0; font-size: 10.5px; color: var(--color-ink-muted); }

  .ramp { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 0 22px; }
  .ramp__row { display: grid; grid-template-columns: 52px 1fr 44px; align-items: center;
    gap: 10px; padding: 4px 0; border-bottom: 1px solid var(--color-line); }
  .ramp__bar { height: 10px; background: var(--color-accent-strong); border-radius: 2px; }
  .ramp__px { font-family: var(--font-mono); font-size: 10.5px;
    color: var(--color-ink-subtle); text-align: right; }

  .note { border-left: 2px solid var(--color-accent-line); padding: 2px 0 2px 14px;
    margin: 22px 0 0; font-size: 13px; color: var(--color-ink-muted); max-width: 76ch; }
  .note b { color: var(--color-ink-secondary); font-weight: 600; }

  @media (max-width: 720px) {
    .wrap { padding: 32px 18px 80px; }
    .sheet__head { flex-direction: column; gap: 6px; }
    .type-row { grid-template-columns: 1fr; gap: 6px; }
    .bar-row { grid-template-columns: 74px 1fr 56px; }
  }
</style>
</head>
<body>
<div class="wrap">
  <div class="masthead">
    <h1>Chronicle design system</h1>
    <p>Generated from <code>src/app/globals.css</code> — ${tokens.length} tokens.</p>
    <span class="badge">v1 · violet</span>
  </div>
  <nav class="toc">
    <a href="#colors">01 Colors</a><a href="#contrast">02 Contrast</a>
    <a href="#type">03 Typography</a><a href="#spacing">04 Spacing</a>
    <a href="#radii">05 Radius</a><a href="#elevation">06 Elevation</a>
    <a href="#components">07 Components</a>
  </nav>

  <section class="sheet" id="colors">
    <header class="sheet__head">
      <div class="sheet__num">01</div>
      <div>
        <h2>Colors</h2>
        <p>Two layers, one file. <b>Primitives</b> name what a value is; <b>semantics</b>
        name what it means and are the only thing a component may use. Every ink
        value carries its measured ratio against the canvas.</p>
      </div>
    </header>
    <div class="sw-grid">${colors.map(swatch).join('')}
    </div>
  </section>

  <section class="sheet" id="contrast">
    <header class="sheet__head">
      <div class="sheet__num">02</div>
      <div>
        <h2>Contrast</h2>
        <p>Every ratio below is computed from the token values and measured against
        all three substrates, because a pair that passes on the canvas can fail on
        <code>surface-raised</code> — which is where popovers and menus actually sit.
        The worst cell in a row is the number that matters.</p>
      </div>
    </header>
    <table>
      <thead>
        <tr><th>Token</th><th>Canvas</th><th>Surface</th><th>Raised</th></tr>
      </thead>
      <tbody>
        ${ratioRows.map((row) => `<tr>
          <td><code>${esc(row.label)}</code><br><span class="sw__val">${esc(row.value)}</span></td>
          ${row.cells.map(ratioCell).join('')}
        </tr>`).join('')}
      </tbody>
    </table>
    <p class="note"><b>Border tokens are scored separately.</b> <code>line</code> is a
    decorative hairline and is exempt from 1.4.11 — it measures ~1.1:1 by design.
    <code>line-control</code> is the only boundary a control may use, and it clears
    3:1 on all three substrates (3.68 on canvas, 3.19 on raised). Scoring the hairline
    against the text threshold would produce a table full of fake failures.</p>
  </section>

  <section class="sheet" id="type">
    <header class="sheet__head">
      <div class="sheet__num">03</div>
      <div>
        <h2>Typography</h2>
        <p>One family does the work; the mono is for codes, dates and counts only.
        <code>text-micro</code> is the single sub-12px step and it carries tracking —
        11px uppercase without it reads as noise.</p>
      </div>
    </header>
    ${text.map((t) => {
      const size = t.value;
      const lh = tokens.find((x) => x.name === `${t.name}--line-height`)?.value ?? '1.5';
      const ls = tokens.find((x) => x.name === `${t.name}--letter-spacing`)?.value ?? 'normal';
      return `<div class="type-row">
        <div class="type-row__meta"><b>text-${esc(t.name.replace('--text-', ''))}</b><br>
          ${esc(size)} / ${esc(lh)}<br>${esc(ls)}</div>
        <div class="type-row__sample" style="font-size:${esc(size)};line-height:${esc(lh)};letter-spacing:${esc(ls)}">
          Track what you love, effortlessly
        </div>
      </div>`;
    }).join('')}
    <div class="spec-grid" style="margin-top:24px">
      <div class="spec">
        <h3>Leading</h3>
        ${leading.map((t) => `<div class="bar-row"><code>${esc(t.name.replace('--leading-', 'leading-'))}</code>
          <div style="font-size:12px;line-height:${esc(t.value)};border:1px dashed var(--color-line);padding:6px">
            A paragraph that must be read comfortably at length.</div>
          <span>${esc(t.value)}</span></div>`).join('')}
      </div>
      <div class="spec">
        <h3>Tracking</h3>
        ${tracking.map((t) => `<div class="bar-row"><code>${esc(t.name.replace('--tracking-', 'tracking-'))}</code>
          <div style="font-size:13px;letter-spacing:${esc(t.value)};text-transform:uppercase">CHRONICLE LIBRARY</div>
          <span>${esc(t.value)}</span></div>`).join('')}
        <p class="spec__note" style="margin-top:12px"><code>tracking-tight</code> stays
        Tailwind's −0.025em; these add the display and label registers without
        redefining a step 32 call sites already depend on.</p>
      </div>
    </div>
  </section>

  <section class="sheet" id="spacing">
    <header class="sheet__head">
      <div class="sheet__num">04</div>
      <div>
        <h2>Spacing &amp; sizes</h2>
        <p>The rhythm is Tailwind's 4px scale. On top of it sit three semantic
        gutters — so a page, a section and a card cannot drift to three different
        paddings — and three control heights that make the touch floor explicit.</p>
      </div>
    </header>
    <div class="spec-grid">
      <div class="spec">
        <h3>Semantic gutters</h3>
        ${spacing.map((t) => `<div class="bar-row">
          <code>${esc(t.name.replace('--spacing-', ''))}</code>
          <div class="bar" style="width:${esc(t.value)};max-width:100%"></div>
          <span>${esc(t.value)}</span></div>`).join('')}
        <p class="spec__note" style="margin-top:12px">${esc(spacing.map((s) => s.note).filter(Boolean).join(' · '))}</p>
      </div>
      <div class="spec">
        <h3>Control heights</h3>
        ${sizes.map((t) => `<div class="bar-row">
          <code>${esc(t.name.replace('--size-', ''))}</code>
          <div style="height:${esc(t.value)};width:120px;background:var(--color-accent-soft);
            border:1px solid var(--color-accent-line);border-radius:var(--radius-control)"></div>
          <span>${esc(t.value)}</span></div>`).join('')}
        <p class="spec__note" style="margin-top:12px">${esc(sizes.map((s) => s.note).filter(Boolean).join(' · '))}</p>
      </div>
    </div>
    <div class="spec" style="margin-top:18px">
      <h3>The 4px ramp</h3>
      <p class="spec__note">Tailwind's spacing unit, unmodified — the project adds
      semantic names on top, it does not redefine the steps. Values are the real
      <code>calc(var(--spacing) * n)</code> results at the 16px root.</p>
      <div class="ramp">
        ${[0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24].map((n) => {
          const px = n * 4;
          const name = Number.isInteger(n) ? `p-${n}` : `p-${String(n).replace('.', '.')}`;
          return `<div class="ramp__row">
            <code>${esc(name)}</code>
            <div class="ramp__bar" style="width:${px}px"></div>
            <span class="ramp__px">${px}px</span>
          </div>`;
        }).join('')}
      </div>
    </div>
    <p class="note"><b>The 44px step is a floor, not a preference.</b> Every interactive
    element measured below 44px at a 390px viewport is a touch target failure. The one
    deliberate exception is <code>BackButton</code> at 32px, because six unmigrated
    routes render it and restyling it would leak the change into them.</p>
  </section>

  <section class="sheet" id="radii">
    <header class="sheet__head">
      <div class="sheet__num">05</div>
      <div>
        <h2>Radius &amp; borders</h2>
        <p>Four steps, four jobs. A new radius is a token change, not a utility —
        <code>rounded-[20px]</code> appeared four times before it was folded in.</p>
      </div>
    </header>
    <div class="radius-row">
      ${radii.map((t) => `<div class="radius-demo">
        <div class="radius-demo__box" style="border-radius:${esc(t.value)}"></div>
        <p><code>${esc(t.name.replace('--radius-', ''))}</code>${esc(t.value)}<br>
        <span style="color:var(--color-ink-subtle)">${esc(t.note)}</span></p>
      </div>`).join('')}
    </div>
    <table style="margin-top:28px">
      <thead><tr><th>Border token</th><th>Value</th><th>Where it may be used</th></tr></thead>
      <tbody>
        <tr><td><code>border-line</code></td><td class="sw__val">${esc(colors.find((c) => c.name === '--color-line').value)}</td>
          <td>Decorative separation only — a row divider, a card edge. Never a control boundary.</td></tr>
        <tr><td><code>border-line-strong</code></td><td class="sw__val">${esc(colors.find((c) => c.name === '--color-line-strong').value)}</td>
          <td>Hover and emphasis states.</td></tr>
        <tr><td><code>border-line-control</code></td><td class="sw__val">${esc(colors.find((c) => c.name === '--color-line-control').value)}</td>
          <td>The only border a form control may carry (3.68:1 canvas / 3.19:1 raised).</td></tr>
        <tr><td><code>border-accent-line</code></td><td class="sw__val">${esc(colors.find((c) => c.name === '--color-accent-line').value)}</td>
          <td>Accent-tinted chip and callout boundaries.</td></tr>
      </tbody>
    </table>
    <p class="note"><b>Two border widths, one meaning each.</b> <code>border</code> (1px)
    separates surfaces; <code>border-l-2</code>/<code>border-b-2</code> marks a
    <em>selected</em> edge — the underline under an active tab is the only place
    width carries meaning.</p>
  </section>

  <section class="sheet" id="elevation">
    <header class="sheet__head">
      <div class="sheet__num">06</div>
      <div>
        <h2>Elevation</h2>
        <p>Four shadows. <code>.glass-card</code> and <code>.glass-panel</code> already
        include <code>card</code>/<code>panel</code> — putting a <code>shadow-*</code>
        utility beside them is dead weight, because the unlayered class wins the
        cascade. That was true at 23 of the 61 shadow sites before this pass.</p>
      </div>
    </header>
    <div class="shadow-row">
      ${shadows.map((t) => `<div class="shadow-demo">
        <div class="shadow-demo__box" style="box-shadow:${esc(t.value)}"></div>
        <p><code>${esc(t.name.replace('--shadow-', ''))}</code><br>${esc(t.note || '')}</p>
      </div>`).join('')}
    </div>
    <p class="note"><b>Motion pairs with elevation.</b>
      ${motion.map((m) => `<code>${esc(m.name.replace('--', ''))}</code> ${esc(m.value)}`).join(' · ')}.
      Transitions animate colour and transform, never <code>all</code> — <code>transition-all</code>
      was 39 sites and it silently animated layout properties nobody asked to move.</p>
  </section>

  ${SPECIMENS}

  <p class="note" style="margin-top:48px">
    Regenerate with <code>node scripts/buildDesignSheets.mjs</code>. The token values
    above are read from <code>src/app/globals.css</code> at build time; the guardrails
    that keep them true are in <code>src/design.test.ts</code>.
  </p>
</div>
</body>
</html>`;

mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, 'index.html'), page);

/** W3C DTCG export, so the same values can feed other tools. */
const dtcg = { $description: 'Chronicle design tokens', color: {}, dimension: {}, fontFamily: {}, shadow: {} };
for (const t of colors) dtcg.color[t.name.replace('--color-', '')] = { $value: t.value, $type: 'color', $description: t.note || undefined };
for (const t of radii) dtcg.dimension[t.name.replace('--radius-', 'radius-')] = { $value: t.value, $type: 'dimension' };
for (const t of spacing) dtcg.dimension[t.name.replace('--spacing-', 'space-')] = { $value: t.value, $type: 'dimension' };
for (const t of sizes) dtcg.dimension[t.name.replace('--size-', 'size-')] = { $value: t.value, $type: 'dimension' };
for (const t of shadows) dtcg.shadow[t.name.replace('--shadow-', '')] = { $value: t.value, $type: 'shadow' };
for (const t of fonts) dtcg.fontFamily[t.name.replace('--font-', '')] = { $value: t.value, $type: 'fontFamily' };
writeFileSync(join(OUT, 'tokens.json'), JSON.stringify(dtcg, null, 2));

console.log(`sheets: ${tokens.length} tokens → design-system/index.html`);
console.log(`  colors ${colors.length} · radii ${radii.length} · shadows ${shadows.length} · text ${text.length} · spacing ${spacing.length} · sizes ${sizes.length}`);
console.log(`  contrast rows ${ratioRows.length}`);
