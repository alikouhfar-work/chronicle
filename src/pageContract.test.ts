import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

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

      const delegated = source.match(/from '(@\/modules\/[^']+)'/g) ?? [];
      return delegated.some((specifier) => {
        // `@/*` maps to `src/*` (tsconfig paths), not to the repo root.
        const path = specifier.replace(/from '|'/g, '').replace('@/', 'src/');
        // The specifier may be a file (`…/components/PersonDetails`) or a barrel
        // (`…/index`); try the file first, then the directory index.
        const candidates = [
          join(ROOT, `${path}.tsx`),
          join(ROOT, `${path}.ts`),
          join(ROOT, `${path}/index.tsx`),
          join(ROOT, `${path}/index.ts`),
        ];
        return candidates.some((candidate) => {
          try {
            return /PageShell|AuthShell/.test(readFileSync(candidate, 'utf8'));
          } catch {
            return false;
          }
        });
      });
    };

    const offenders = pageFiles.filter((file) => !rendersShell(file)).map(toRepoPath).sort();

    expect(offenders).toEqual([]);
  });

  it('does not render its own h1', () => {
    // The shell owns the page heading. Two h1s is the defect `/settings/profile`
    // shipped; none is the defect `/library` shipped.
    const offenders = pageFiles
      .filter((file) => /<h1\b/.test(read(file)))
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
    // `variant="hero"` is the dashboard's alone; a second hero would reintroduce
    // the 48px-everywhere drift the plan set out to end.
    const heroes = pageFiles
      .filter((file) => /variant="hero"/.test(read(file)))
      .map(toRepoPath)
      .sort();

    expect(heroes).toEqual(['src/app/(main)/(dashboard)/page.tsx']);
  });
});
