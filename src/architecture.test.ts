import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, dirname, relative, sep } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Architecture guardrails (Phase 2.3).
 *
 * These tests lock the layout rules so future edits can't quietly undo them:
 *   1. `types/` and `*.types.ts` files are type-only — no runtime statements.
 *   2. Database reads live in `services/`; external API reads in `queries/`.
 *   3. `"use client"` stays out of pages/layouts (Next only allows it in
 *      error boundaries, which must be client components).
 *   4. Client Components never import the Prisma client directly.
 */

const SRC_ROOT = join(process.cwd(), 'src');

const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((entry) => {
    const fullPath = join(dir, entry);
    if (entry === 'node_modules' || entry === '.next') return [];
    return statSync(fullPath).isDirectory() ? walk(fullPath) : [fullPath];
  });

const sourceFiles = walk(SRC_ROOT).filter(
  (file) => file.endsWith('.ts') || file.endsWith('.tsx'),
);

const toRepoPath = (file: string): string => relative(process.cwd(), file).split(sep).join('/');

const stripComments = (source: string): string =>
  source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');

const isTypeDefinitionFile = (file: string): boolean => {
  const repoPath = toRepoPath(file);
  return (
    repoPath.includes('/types/') ||
    repoPath.endsWith('/types.ts') ||
    repoPath.endsWith('.types.ts')
  );
};

const RUNTIME_STATEMENT =
  /^(?:export\s+)?(?:const|let|var|function|async\s+function|class|enum)\s/m;

describe('types files are type-only', () => {
  it('scans the source tree (guards against an empty match set)', () => {
    expect(sourceFiles.length).toBeGreaterThan(200);
    expect(sourceFiles.filter(isTypeDefinitionFile).length).toBeGreaterThan(100);
  });

  it('contains no runtime declarations', () => {
    const offenders = sourceFiles
      .filter(isTypeDefinitionFile)
      .filter((file) => RUNTIME_STATEMENT.test(stripComments(readFileSync(file, 'utf8'))))
      .map(toRepoPath);

    expect(offenders).toEqual([]);
  });

  it('detects a runtime declaration when one is present', () => {
    expect(RUNTIME_STATEMENT.test('export const COMMENT_MIN_LENGTH = 1;')).toBe(true);
    expect(RUNTIME_STATEMENT.test('export type CommentMediaType = "movie";')).toBe(false);
  });
});

describe('services own the database, queries own external APIs', () => {
  it('keeps Prisma out of queries/', () => {
    const offenders = sourceFiles
      .filter((file) => toRepoPath(file).includes('/queries/'))
      .filter((file) => readFileSync(file, 'utf8').includes('@/infra/db/prisma'))
      .map(toRepoPath);

    expect(offenders).toEqual([]);
  });

  it('keeps TMDB transport out of services/', () => {
    const offenders = sourceFiles
      .filter((file) => toRepoPath(file).includes('/services/'))
      .filter((file) => {
        const source = readFileSync(file, 'utf8');
        return source.includes('@/infra/tmdb/client') || /\btmdbFetch\b/.test(source);
      })
      .map(toRepoPath);

    expect(offenders).toEqual([]);
  });
});

describe('server-first rendering', () => {
  it('does not mark pages or layouts as Client Components', () => {
    const offenders = sourceFiles
      .filter((file) => /(page|layout)\.tsx$/.test(file))
      .filter((file) => readFileSync(file, 'utf8').trimStart().startsWith("'use client'"))
      .map(toRepoPath);

    expect(offenders).toEqual([]);
  });

  it('never imports Prisma from a Client Component', () => {
    const offenders = sourceFiles
      .filter((file) => file.endsWith('.tsx') || file.endsWith('.ts'))
      .filter((file) => {
        const source = readFileSync(file, 'utf8');
        return (
          source.trimStart().startsWith("'use client'") && source.includes('@/infra/db/prisma')
        );
      })
      .map(toRepoPath);

    expect(offenders).toEqual([]);
  });
});

/**
 * Layering (Phase 5, WP-25).
 *
 * The dependency direction is `app → features → shared → infra`. The two rules
 * below are absolute; the third is a ratchet over the feature-to-feature edges
 * that exist today, so new ones cannot appear without editing this list on
 * purpose.
 */
const MODULE_IMPORT = /from\s+['"]@\/features\/([a-z-]+)/g;

const featureImportsOf = (file: string): string[] =>
  [...readFileSync(file, 'utf8').matchAll(MODULE_IMPORT)].flatMap((m) => (m[1] ? [m[1]] : []));

describe('layer direction', () => {
  it('keeps features out of shared/', () => {
    const offenders = sourceFiles
      .filter((file) => toRepoPath(file).startsWith('src/shared/'))
      .filter((file) => featureImportsOf(file).length > 0)
      .map(toRepoPath);

    expect(offenders).toEqual([]);
  });

  it('keeps infra/ below shared/ and features/', () => {
    const offenders = sourceFiles
      .filter((file) => toRepoPath(file).startsWith('src/infra/'))
      .filter((file) => {
        const source = readFileSync(file, 'utf8');
        return featureImportsOf(file).length > 0 || source.includes("from '@/shared/ui");
      })
      .map(toRepoPath);

    expect(offenders).toEqual([]);
  });

  it('only allows the feature→feature edges that already exist', () => {
    // Snapshot of 2026-12-09, after `discovery` was dissolved into four real
    // features (credit / genre / person / search). Shrinking is fine; adding is
    // not — move the code down a layer instead. Genuine two-way pairs to unwind:
    // library↔search, comments↔notes, show↔episode-season.
    const ALLOWED: Record<string, string[]> = {
      comments: ['notes', 'notifications', 'user'],
      credit: [],
      dashboard: ['episode-season', 'library', 'movie', 'show'],
      'episode-season': ['media', 'rewatch', 'show'],
      genre: [],
      library: [
        'comments',
        'credit',
        'episode-season',
        'movie',
        'notes',
        'rewatch',
        'search',
        'show',
      ],
      media: ['credit', 'genre'],
      movie: ['credit', 'genre', 'media'],
      notes: ['comments', 'media'],
      notifications: ['comments', 'user'],
      person: ['genre', 'library', 'movie', 'show'],
      rewatch: ['media'],
      search: ['genre', 'movie', 'show'],
      show: ['credit', 'genre', 'episode-season', 'media'],
    };

    const offenders: string[] = [];
    for (const file of sourceFiles) {
      const repoPath = toRepoPath(file);
      if (!repoPath.startsWith('src/features/') || /\.test\.|__fixtures__/.test(repoPath)) continue;

      const from = repoPath.split('/')[2];
      for (const to of new Set(featureImportsOf(file))) {
        if (to === from) continue;
        const allowed = from ? (ALLOWED[from] ?? []) : [];
        if (!allowed.includes(to)) offenders.push(`${from} -> ${to} (${repoPath})`);
      }
    }

    expect(offenders).toEqual([]);
  });
});

describe('environment access', () => {
  it('is confined to the env modules', () => {
    // WP-29: one door for configuration. `securityHeaders` is exempt because
    // next.config.ts imports it by relative path and cannot resolve `@/`.
    const ALLOWED = new Set([
      'src/infra/env.ts',
      'src/shared/lib/publicEnv.ts',
      'src/infra/http/securityHeaders.ts',
    ]);

    const offenders = sourceFiles
      .map(toRepoPath)
      .filter((repoPath) => repoPath.startsWith('src/'))
      .filter((repoPath) => !/\.test\.|__fixtures__/.test(repoPath))
      .filter((repoPath) => !ALLOWED.has(repoPath))
      .filter((repoPath) =>
        /process\.env\.[A-Z]/.test(readFileSync(join(process.cwd(), repoPath), 'utf8')),
      );

    expect(offenders).toEqual([]);
  });
});

describe('server env stays server-side', () => {
  it('is never imported by a Client Component', () => {
    const offenders = sourceFiles
      .filter((file) => readFileSync(file, 'utf8').trimStart().startsWith("'use client'"))
      .filter((file) => readFileSync(file, 'utf8').includes("from '@/infra/env'"))
      .map(toRepoPath);

    expect(offenders).toEqual([]);
  });
});

describe('module public surface', () => {
  it('keeps barrels re-exporting only their own module', () => {
    const offenders = sourceFiles
      .filter((file) => /^src\/features\/[a-z-]+\/index\.ts$/.test(toRepoPath(file)))
      .flatMap((file) => {
        const own = toRepoPath(file).split('/')[2];
        const specifiers = [
          ...readFileSync(file, 'utf8').matchAll(/from\s+['"]([^'"]+)['"]/g),
        ].flatMap((m) => (m[1] ? [m[1]] : []));
        return specifiers
          .filter((spec) => spec.includes('@/') && !spec.includes(`@/features/${own}`))
          .map((spec) => `${own}: ${spec}`);
      });

    expect(offenders).toEqual([]);
  });

  it('does not import a barrel by file path', () => {
    const offenders = sourceFiles
      .filter((file) => /from\s+['"]@\/features\/[a-z-]+\/index['"]/.test(readFileSync(file, 'utf8')))
      .map(toRepoPath);

    expect(offenders).toEqual([]);
  });

  it('does not deep-import another feature — index.ts is the only entry point', () => {
    // Constitution Article III.2. A feature's own files may reach into themselves
    // freely; what is banned is `@/features/<other>/anything-but-a-declared-entry`.
    //
    // A feature has exactly two entry points: `index.ts` (client-safe public
    // surface) and `server.ts` (the same, for server-only capability). Both are
    // deliberate files at the feature root; everything below them is internal.
    const DECLARED_ENTRIES = new Set(['index', 'server']);
    const offenders: string[] = [];

    for (const file of sourceFiles) {
      const repoPath = toRepoPath(file);
      if (!repoPath.startsWith('src/')) continue;

      const own = repoPath.startsWith('src/features/') ? repoPath.split('/')[2] : null;
      const source = readFileSync(file, 'utf8');

      for (const match of source.matchAll(/from\s+['"]@\/features\/([a-z-]+)\/([^'"]+)['"]/g)) {
        const [, target, rest] = match;
        if (!target || !rest) continue;
        // A feature importing itself by deep path is fine.
        if (own === target) continue;
        // A declared entry point is legal; the barrel-by-filename case is its own test.
        if (DECLARED_ENTRIES.has(rest)) continue;
        offenders.push(`${repoPath}: @/features/${target}/${rest}`);
      }
    }

    expect(offenders).toEqual([]);
  });

  it('gives every feature a barrel', () => {
    const features = readdirSync(join(process.cwd(), 'src/features')).filter((entry) =>
      statSync(join(process.cwd(), 'src/features', entry)).isDirectory(),
    );

    // Every feature directory must expose index.ts as its public surface.
    const withoutBarrel = features.filter(
      (feature) =>
        !sourceFiles.some((file) => toRepoPath(file) === `src/features/${feature}/index.ts`),
    );

    expect(features.length).toBeGreaterThan(0);
    expect(withoutBarrel).toEqual([]);
  });

  it('keeps server-only code out of the client-safe barrel', () => {
    // What this protects, and why it is not theoretical: an ESM re-export is
    // unconditional. When `index.ts` re-exported a module that reaches Prisma or
    // `next/headers`, every Client Component importing the barrel pulled the
    // server graph into the browser bundle and `next build` died with
    // "You're importing a module that depends on next/headers" or an unresolved
    // Node builtin ('dns', 'fs', 'net', 'tls'). The fix is a second entry point,
    // `server.ts`, which only server code may import.
    //
    // The reach test must be TRANSITIVE. A one-level check on the barrel's direct
    // target passes vacuously: `fetchCredits` looks clean and only reaches the
    // server two hops down through `@/infra/tmdb/forUser`. Proven with a control
    // (re-adding that export turns this red).
    const SERVER_REACH =
      /@\/infra\/(db\/prisma|tmdb\/forUser|storage)|from 'next\/headers'|import 'server-only'|@prisma\/client/;

    const resolves = (target: string): string | null => {
      for (const candidate of [target, `${target}.ts`, `${target}.tsx`, `${target}/index.ts`]) {
        if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
      }
      return null;
    };

    const reachesServer = (file: string, seen: Set<string> = new Set()): boolean => {
      if (seen.has(file)) return false;
      seen.add(file);

      const source = readFileSync(file, 'utf8');
      // A `'use server'` action is an RPC boundary: the client may import it.
      if (source.slice(0, 300).includes("'use server'")) return false;
      if (SERVER_REACH.test(source)) return true;

      for (const match of source.matchAll(/import\s+(type\s+)?[^;]*from\s+'(@\/[^']+|\.\.?\/[^']+)'/g)) {
        // A type-only import is erased at compile time and cannot pull runtime code.
        if (match[1]) continue;
        const specifier = match[2];
        if (!specifier) continue;
        // A cross-feature barrel is checked by that feature's own iteration; following
        // it here would recurse into unrelated graphs (e.g. a type re-export chain).
        if (specifier.startsWith('@/features/')) continue;
        const base = specifier.startsWith('@/')
          ? join(process.cwd(), specifier.replace('@/', 'src/'))
          : join(dirname(file), specifier);
        const resolved = resolves(base);
        if (resolved && reachesServer(resolved, seen)) return true;
      }

      return false;
    };

    const offenders: string[] = [];
    const features = readdirSync(join(process.cwd(), 'src/features')).filter((entry) =>
      statSync(join(process.cwd(), 'src/features', entry)).isDirectory(),
    );

    for (const feature of features) {
      const barrel = join(process.cwd(), 'src/features', feature, 'index.ts');
      if (!existsSync(barrel)) continue;

      for (const match of readFileSync(barrel, 'utf8').matchAll(
        /export\s+(type\s+)?\{[^}]*\}\s+from\s+'(\.[^']+)'/g,
      )) {
        // A type-only re-export is erased at compile time and ships no runtime
        // code, so it can never drag a server module into the browser bundle.
        if (match[1]) continue;
        const specifier = match[2];
        if (!specifier) continue;
        const resolved = resolves(join(process.cwd(), 'src/features', feature, specifier));
        if (resolved && reachesServer(resolved)) {
          offenders.push(`${feature}/index.ts -> ${specifier}`);
        }
      }
    }

    expect(offenders).toEqual([]);
  });
});

/**
 * Article I.3 of `~/.hermes/CONSTITUTION.md`: every exported utility, hook, service
 * call and Server Action declares its return type. Inference is not enough — three
 * Server Actions were implicitly returning `Promise<any>` through a nested Prisma
 * `include`, which no line-based grep can see and which silently disabled type
 * checking on every caller.
 *
 * A regex cannot match a multi-line signature, so walk the parentheses.
 */
describe('constitution Article I — explicit return types', () => {
  const RETURN_TYPE_SCOPE = /\/(services|lib|utils|hooks|actions|queries|mappers)\//;

  const exportedArrowDeclarations = (source: string): { name: string; typed: boolean }[] => {
    const found: { name: string; typed: boolean }[] = [];
    const start = /^export const ([A-Za-z0-9_]+)\s*=\s*(?:async\s*)?\(/gm;

    for (const match of source.matchAll(start)) {
      const name = match[1];
      if (!name) continue;

      let index = (match.index ?? 0) + match[0].length - 1;
      let depth = 0;

      for (; index < source.length; index += 1) {
        const char = source[index];
        if (char === '(') depth += 1;
        else if (char === ')') {
          depth -= 1;
          if (depth === 0) break;
        }
      }

      const afterParams = source.slice(index + 1, index + 120);
      const arrowAt = afterParams.indexOf('=>');
      // No `=>` before the next statement: the declaration is not an arrow function.
      if (arrowAt === -1) continue;

      found.push({ name, typed: afterParams.slice(0, arrowAt).trim().startsWith(':') });
    }

    return found;
  };

  it('declares a return type on every exported arrow in services, lib, actions and queries', () => {
    const offenders = sourceFiles
      .filter((file) => !file.includes('.test.'))
      .filter((file) => RETURN_TYPE_SCOPE.test(toRepoPath(file)))
      .flatMap((file) =>
        exportedArrowDeclarations(stripComments(readFileSync(file, 'utf8')))
          .filter((declaration) => !declaration.typed)
          .map((declaration) => `${toRepoPath(file)}: ${declaration.name}`),
      );

    expect(offenders).toEqual([]);
  });
});
