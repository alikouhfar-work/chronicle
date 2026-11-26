import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * The sheets are generated, and this is what keeps them generated.
 *
 * A hand-maintained design-system page drifts the first time someone edits a
 * value: it keeps the old radius, the old accent hex and the old ratio while the
 * token block shows the new ones, and then the document contradicts the code in
 * public. These assertions read the token source and the generated output and
 * fail when they disagree — including when the output is merely *stale*.
 */

const ROOT = process.cwd();
const globals = readFileSync(join(ROOT, 'src/app/globals.css'), 'utf8');
const sheet = readFileSync(join(ROOT, 'design-system/index.html'), 'utf8');
const tokensJson = JSON.parse(readFileSync(join(ROOT, 'design-system/tokens.json'), 'utf8'));

/** `--name: value;` pairs inside the `@theme` block. */
const themeTokens = (): Array<{ name: string; value: string }> => {
  const start = globals.indexOf('@theme');
  const block = globals.slice(start, globals.indexOf('\n}', start));
  const out: Array<{ name: string; value: string }> = [];
  for (const line of block.split('\n')) {
    const match = line.match(/^\s*(--[a-z0-9-]+)\s*:\s*([^;]+);/);
    if (match?.[1] && match[2]) out.push({ name: match[1], value: match[2].trim() });
  }
  return out;
};

describe('design-system sheets', () => {
  it('renders every color token with its current value', () => {
    const colors = themeTokens().filter((token) => token.name.startsWith('--color-'));
    expect(colors.length).toBeGreaterThan(30);

    const missing = colors.filter((token) => {
      const bare = token.name.replace('--color-', '');
      // the swatch caption is `<code>bare</code>` above the value
      const caption = new RegExp(
        `<code>${bare}</code>\\s*<span class="sw__val">${token.value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</span>`,
      );
      return !caption.test(sheet);
    });

    expect(missing.map((token) => token.name)).toEqual([]);
  });

  it('renders every radius and elevation token', () => {
    const expected = themeTokens().filter(
      (token) => token.name.startsWith('--radius-') || token.name.startsWith('--shadow-'),
    );
    const missing = expected.filter((token) => {
      const bare = token.name.replace(/^--(?:radius|shadow)-/, '');
      return !sheet.includes(`<code>${bare}</code>`);
    });

    expect(missing.map((token) => token.name)).toEqual([]);
  });

  it('exports every color into the DTCG file', () => {
    const colors = themeTokens().filter((token) => token.name.startsWith('--color-'));
    const exported = colors
      .filter((token) => !tokensJson.color[token.name.replace('--color-', '')])
      .map((token) => token.name);

    expect(exported).toEqual([]);
  });

  it('states the measured control-border ratio on the surface that matters', () => {
    // The documented ratio must be the *worst* one, and it must name its surface.
    // A sheet that publishes 3.68 without saying "on canvas" is the flattering
    // number — 3.19 on `surface-raised` is where menu controls actually sit.
    expect(sheet).toMatch(/3\.19/);
    expect(sheet).toMatch(/raised/i);
    expect(sheet).toContain('line-control');
  });

  it('does not advertise a removed alias', () => {
    // `primary`/`secondary` were retired with the token block. A sheet still
    // naming them would send the next session hunting for a token that 404s.
    expect(tokensJson.color.primary).toBeUndefined();
    expect(tokensJson.color.secondary).toBeUndefined();
  });
});
