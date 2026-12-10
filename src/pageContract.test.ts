import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';

/**
 * The page contract.
 *
 * Every route renders through `PageShell` (or `AuthShell` for the signed-out
 * pages). This is the rule that keeps the twelve routes from drifting back into
 * five title sizes and three rhythms, which is what the 2026-11-26 audit found:
 * 48/30/24px page titles, `/library` with no `h1` at all, `/settings/profile`
 * with two, and five back links that all said "Back to dashboard".
 *
 * These are static assertions over the source. They cannot prove the rendered
 * document is right — `npm run design:audit` counts `h1`s in the live DOM for
 * that — but they do catch the regression that actually happens: a new page
 * written without the shell, or an old one quietly re-adding its own heading.
 */

const ROOT = process.cwd();
const APP = join(ROOT, 'src/app');

const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });

const pageFiles = walk(APP).filter((file) => file.endsWith('page.tsx'));
const read = (file: string) => readFileSync(file, 'utf8');
const toRepoPath = (file: string) => relative(ROOT, file);

/**
 * Pages that legitimately own their `h1` without `ownsHeading`, because the
 * heading lives on a branch that never constructs a shell.
 *
 * `/library/[...slug]` returns `PublicMediaPreview` for a signed-out visitor
 * before `PageShell` exists, so `PublicMediaPreview`'s `h1` is the only heading
 * on that document. This list is deliberately a hand-written allow-list rather
 * than a pattern: adding to it is a decision someone has to defend.
 */
const SIGNED_OUT_BRANCH_OWNERS = new Set(['src/app/(main)/library/[...slug]/page.tsx']);

describe('page contract', () => {
  it('finds every route', () => {
    // A guardrail that silently matches nothing certifies everything as fine.
    expect(pageFiles.length).toBeGreaterThanOrEqual(12);
  });

  it('renders every page through PageShell or AuthShell', () => {
    // A route may delegate to a module component that renders the shell for it
    // (`/person/[id]` → `PersonDetails`). The rule follows exactly one hop, so a
    // delegating page still has to resolve to a shell somewhere — it cannot just
    // hand off into the void.
    const rendersShell = (file: string): boolean => {
      const source = read(file);
      if (/PageShell|AuthShell/.test(source)) return true;

      // Feature barrels are the only legal entry point now, so a delegating page
      // imports a NAME from `@/features/<x>` and the shell lives in the file that
      // name is re-exported from. Follow the barrel, then that file.
      const delegated = [
        ...source.matchAll(/import\s+(?:type\s+)?\{([^}]*)\}\s+from\s+'(@\/features\/[^']+)'/g),
      ];
      return delegated.some(([, names, specifier]) => {
        if (!specifier) return false;
        // `@/*` maps to `src/*` (tsconfig paths), not to the repo root.
        const path = specifier.replace('@/', 'src/');
        const candidates = [
          join(ROOT, `${path}.tsx`),
          join(ROOT, `${path}.ts`),
          join(ROOT, `${path}/index.tsx`),
          join(ROOT, `${path}/index.ts`),
        ];
        const barrel = candidates.find((candidate) => existsSync(candidate));
        if (!barrel) return false;
        if (/PageShell|AuthShell/.test(read(barrel))) return true;

        // Resolve each imported name to the file the barrel pulls it from.
        const barrelSource = read(barrel);
        return (names ?? '').split(',').some((rawName) => {
          const name = rawName.trim().replace(/^type\s+/, '').split(' as ')[0]?.trim();
          if (!name) return false;
          const line = new RegExp(`export\\s+(?:type\\s+)?\\{[^}]*\\b${name}\\b[^}]*\\}\\s+from\\s+'([^']+)'`);
          const reexport = barrelSource.match(line);
          if (!reexport) return /PageShell|AuthShell/.test(barrelSource);
          const target = (reexport[1] ?? '').replace('@/', 'src/');
          // Barrel re-exports are relative (`./components/X`) or aliased (`@/features/x/...`).
          const resolved = target.startsWith('src/')
            ? join(ROOT, target)
            : join(dirname(barrel), target);
          return [resolved, `${resolved}.tsx`, `${resolved}.ts`, `${resolved}/index.ts`]
            .filter((file) => existsSync(file) && statSync(file).isFile())
            .some((file) => /PageShell|AuthShell/.test(read(file)));
        });
      });
    };

    const offenders = pageFiles.filter((file) => !rendersShell(file)).map(toRepoPath).sort();

    expect(offenders).toEqual([]);
  });

  it('does not render its own h1', () => {
    // The shell owns the page heading. Two h1s is the defect `/settings/profile`
    // shipped; none is the defect `/library` shipped. The exception is a page whose
    // composed body renders the heading itself — it must then declare `ownsHeading`,
    // which the shell enforces by throwing when the body renders none.
    //
    // The probe follows renders, not imports, and it follows them transitively: the
    // dashboard renders `DashboardHero`, whose `h1` lives one level deeper in
    // `DashboardHeroIntro`. Matching only direct reads of each imported file passed
    // while the page was broken, which is exactly the vacuous-guardrail trap.
    const IMPORTS = /import\s+(?:type\s+)?\{([^}]*)\}\s+from\s+'(@\/[^']+)'/g;

    const resolveModule = (specifier: string): { source: string; from: string } | null => {
      const path = specifier.replace('@/', 'src/');
      const candidates = [
        join(ROOT, `${path}.tsx`),
        join(ROOT, `${path}.ts`),
        join(ROOT, `${path}/index.tsx`),
        join(ROOT, `${path}/index.ts`),
      ];
      for (const candidate of candidates) {
        try {
          return { source: readFileSync(candidate, 'utf8'), from: candidate };
        } catch {
          // try the next candidate
        }
      }
      return null;
    };

    /** Renders reachable from `source`, resolved through `@/` imports. */
    const rendersH1 = (source: string, seen: Set<string>, depth = 0): boolean => {
      if (depth > 4) return false;
      if (/<h1\b/.test(source)) return true;

      const rendered = [...source.matchAll(/<([A-Z][A-Za-z0-9]*)[\s/>]/g)].map(
        (match) => String(match[1]),
      );
      if (rendered.length === 0) return false;

      for (const match of source.matchAll(IMPORTS)) {
        const names = String(match[1]).split(',').map((entry) => entry.trim());
        const localNames = names
          .map((entry) => entry.split(/\s+as\s+/).pop() ?? entry)
          .filter(Boolean);
        if (!localNames.some((name) => rendered.includes(name))) continue;

        const specifier = String(match[2]);

        // A shell IS the page heading's owner, so following it would flag every
        // route that renders correctly. The rule is about a *body* that renders a
        // heading of its own.
        if (/shared\/ui\/(?:PageShell|AuthShell)$/.test(specifier)) continue;

        const target = resolveModule(specifier);
        if (!target || seen.has(target.from)) continue;

        seen.add(target.from);
        if (rendersH1(target.source, seen, depth + 1)) return true;
      }

      return false;
    };

    const offenders = pageFiles
      .filter((file) => {
        const source = read(file);
        if (/<h1\b/.test(source)) return true;

        const carriesHeading = rendersH1(source, new Set([file]));

        // Match the *prop*, not the word: a comment that names `ownsHeading` must
        // not be able to satisfy this rule, which is what let the first negative
        // control pass while the prop was gone.
        const declaresOwnership = /<PageShell\b[^>]*\bownsHeading\b/.test(source);

        return carriesHeading && !declaresOwnership;
      })
      // A page may render its own heading on a branch that never reaches a shell at
      // all. `/library/[...slug]` returns `PublicMediaPreview` for a signed-out
      // visitor before `PageShell` is ever constructed, so its `h1` is the only
      // heading on that document — correct, and out of this rule's scope. Named
      // here rather than pattern-matched, so a new exception has to be justified.
      .filter((file) => !SIGNED_OUT_BRANCH_OWNERS.has(toRepoPath(file)))
      .map(toRepoPath)
      .sort();

    expect(offenders).toEqual([]);
  });

  it('does not set its own page rhythm or entry animation', () => {
    // Both belong to the shell so the timing and the gaps cannot drift per page.
    const offenders = pageFiles
      .filter((file) => {
        const source = read(file);
        // A page may pass space-y-* to an inner section; it may not put it on
        // its own root element, which is what the audit measured before.
        const rootTag = source.match(/<PageShell|<AuthShell|<article\b[^>]*|<div\b[^>]*/)?.[0] ?? '';
        return /animate-fade-in/.test(source) || /space-y-/.test(rootTag);
      })
      .map(toRepoPath)
      .sort();

    expect(offenders).toEqual([]);
  });

  it('names a real parent on every back link', () => {
    // "Back to dashboard" on the episode page was wrong for four of the five
    // pages that rendered it. A back link must name where it actually goes.
    const offenders = pageFiles
      .filter((file) => {
        const source = read(file);
        return /label:\s*['"]Back['"]/.test(source) || /label="Back"/.test(source);
      })
      .map(toRepoPath)
      .sort();

    expect(offenders).toEqual([]);
  });

  it('does not override the shell page width', () => {
    // `(main)/layout.tsx` owns the gutter and the outer max width; the shell owns
    // the reading measure. A page passing its own `max-w-*` re-implements the
    // shell's width contract and desynchronises from the header. `mx-auto` is
    // legitimate — it centres the shell's capped column — so only `max-w-*` is
    // banned here.
    const offenders = pageFiles
      .filter((file) => {
        const shellCall = read(file).match(/<PageShell[\s\S]{0,400}?>/)?.[0] ?? '';
        return /\bmax-w-/.test(shellCall);
      })
      .map(toRepoPath)
      .sort();

    expect(offenders).toEqual([]);
  });

  it('keeps one page-title size for everything that is not the dashboard', () => {
    // The dashboard no longer opts into a hero *rank* — its hero owns the heading
    // composition and sets its own display size. Nothing else may grow one, which
    // is what `variant="hero"` used to guard. The retired prop is asserted gone so
    // it cannot come back as a second title scale.
    const offenders = pageFiles
      .filter((file) => /variant="hero"|page-title--hero/.test(read(file)))
      .map(toRepoPath)
      .sort();

    expect(offenders).toEqual([]);
  });

  it('declares ownsHeading only on composed pages that own their h1', () => {
    // Three composed headings are the budget, and each one is a *surface*, not a
    // title block: the dashboard's hero (artwork + headline + figures in one
    // panel), the public profile's rail (portrait + name + handle + counts in one
    // card), and a library title's header (poster + title + meta + controls in one
    // panel — the name belongs to the artwork beside it, and a title block above
    // the card repeated it). Anchored on the prop, not the word, so a comment
    // cannot satisfy it.
    const owners = pageFiles
      .filter((file) => /<PageShell\b[^>]*\bownsHeading\b/.test(read(file)))
      .map(toRepoPath)
      .sort();

    expect(owners).toEqual([
      'src/app/(main)/(dashboard)/page.tsx',
      'src/app/(main)/library/[...slug]/page.tsx',
      'src/app/(main)/user/[username]/page.tsx',
    ]);
  });

  it('renders the library media-type switch with the shared TabNav', () => {
    // Series and films are two addresses, so the page renders the shared link strip
    // itself. A feature wrapper here was a second drawing of a tab strip, and a
    // client leaf that existed only to hand icon components to a client prop.
    const source = read(join(APP, '(main)/library/page.tsx'));

    expect(source).toMatch(/from '@\/shared\/ui\/TabNav'/);
    expect(source).toMatch(/<TabNav\b/);
    expect(source).not.toMatch(/LibraryMediaTypeSwitch/);
  });
});
