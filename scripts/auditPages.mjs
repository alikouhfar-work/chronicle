#!/usr/bin/env node
/**
 * Live page audit.
 *
 * `src/pageContract.test.ts` reads source; this reads the rendered document. Both
 * are needed: a page can import `PageShell` and still render two `h1`s once a
 * component below it adds one, and only the DOM knows the real computed title
 * size and the real gap between blocks.
 *
 * Usage: npm run design:audit [-- --base http://localhost:3000]
 *   Requires a running server and a signed-in session for the private routes.
 *   Routes that redirect to /login are reported as "auth" rather than failed.
 *
 * Exit code is 1 when a route breaks the contract, so it can gate CI.
 */
import { argv } from 'node:process';

const BASE = (() => {
  const index = argv.indexOf('--base');
  return index === -1 ? 'http://localhost:3000' : argv[index + 1];
})();

/** Every route in the app, with the title rank it is allowed to use. */
const ROUTES = [
  // The dashboard's hero sets its own display size — it is the one page whose
  // heading lives inside a composed panel rather than in the shell's title block.
  // It still owes exactly one `h1`; only the size is its own.
  { path: '/', variant: 'display' },
  { path: '/library', variant: 'default' },
  { path: '/search', variant: 'default' },
  { path: '/notes', variant: 'default' },
  { path: '/settings/profile', variant: 'default' },
  // The profile's `h1` is the person's name inside the rail, at the sheet's 22px
  // — the page has no title block above the columns. Its own rank so the audit
  // still asserts an exact size instead of loosening the default.
  { path: '/user/demo', variant: 'rail' },
  { path: '/user/demo/followers', variant: 'default' },
  { path: '/user/demo/following', variant: 'default' },
  { path: '/person/287', variant: 'default' },
  { path: '/library/movie/1003596', variant: 'default' },
  { path: '/search/movie/550', variant: 'default' },
  {
    path: '/library/tv/254630/episode/c62e08e0-1262-4065-b8dd-70bb95c51be1',
    variant: 'default',
  },
  { path: '/login', variant: 'default', auth: true },
  { path: '/signup', variant: 'default', auth: true },
];

const EXPECTED = {
  // `min`: the hero's rank is 36 → 48 → 60 across breakpoints, so the audit pins a
  // floor rather than one exact size. A second page growing into this range would
  // still fail, because every other route asserts an exact size.
  display: { at1440: 48, at390: 36 },
  default: { at1440: '30px', at390: '24px' },
  // The profile rail's name: one size at both breakpoints, because the rail is
  // 296px wide on a desktop and full-width on a phone.
  rail: { at1440: '22px', at390: '22px' },
  gap: { at1440: 32, at390: 24 },
};

const pad = (value, width) => String(value).padEnd(width);

/** Runs one route in a fresh tab and returns its measured shape. */
const auditRoute = async (page, route, width, height) => {
  await page.setViewportSize({ width, height });
  const response = await page.goto(`${BASE}${route.path}`, { waitUntil: 'networkidle' });
  if (response && response.status() >= 300 && response.status() < 400) {
    return { skipped: true, reason: `redirect ${response.status()}` };
  }

  return page.evaluate(() => {
    // `PageShell` renders an <article>; `AuthShell` renders <main> + its own
    // wrapper (it is a full-page shell, not a block inside the app frame). Both
    // are the page root for measurement purposes.
    const article =
      document.querySelector('main article') ??
      document.querySelector('main > .animate-fade-in') ??
      document.querySelector('main > div.relative');
    const headings = [...document.querySelectorAll('main h1')];

    if (!article) return { error: 'no page root' };

    const children = [...article.children];
    const rects = children.map((child) => child.getBoundingClientRect());
    const gaps = rects
      .slice(1)
      .map((rect, index) => Math.round(rect.top - rects[index].bottom));

    return {
      // A signed-in visit to /login redirects client-side to the dashboard, which
      // would otherwise be measured as if it were the login page.
      landed: location.pathname,
      childCount: children.length,
      h1Count: headings.length,
      size: headings[0] ? getComputedStyle(headings[0]).fontSize : null,
      // The first gap is the rhythm; later gaps can legitimately be larger.
      gap: gaps[0] ?? null,
      back: (document.body.innerText.match(/Back to [A-Za-z0-9' ]+/) ?? ['—'])[0],
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    };
  });
};

const main = async () => {
  const { chromium } = await import('playwright');
  const browser = await chromium.launch();
  const failures = [];

  const signIn = async () => {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
    const button = page.getByRole('button', { name: 'Sign in' });
    if (await button.count()) {
      await button.first().click();
      await page.waitForURL((url) => !url.pathname.startsWith('/login'), { timeout: 15000 });
    }
    return page;
  };

  const page = await signIn();
  // The auth pages are only reachable signed out — a signed-in visit redirects to
  // the dashboard, and measuring that would report the dashboard's hero title as
  // if it belonged to /login.
  const anonPage = await (await browser.newContext()).newPage();

  console.log(pad('route', 52), pad('h1', 4), pad('1440', 6), pad('390', 6), 'back');
  console.log('-'.repeat(96));

  for (const route of ROUTES) {
    const runner = route.auth ? anonPage : page;
    const wide = await auditRoute(runner, route, 1440, 900);
    const narrow = await auditRoute(runner, route, 390, 844);

    if (wide.skipped || narrow.skipped) {
      console.log(pad(route.path, 52), pad('auth', 4), 'redirected — signed out, not audited');
      continue;
    }
    const redirected =
      (wide.landed && wide.landed !== route.path) ||
      (narrow.landed && narrow.landed !== route.path);
    if (redirected) {
      console.log(
        pad(route.path, 52),
        pad('—', 4),
        `redirected to ${wide.landed ?? narrow.landed} — not audited`,
      );
      continue;
    }

    if (wide.error || narrow.error) {
      console.log(pad(route.path, 52), 'ERROR', wide.error ?? narrow.error);
      failures.push(`${route.path}: ${wide.error ?? narrow.error}`);
      continue;
    }

    const expect = EXPECTED[route.variant];
    const problems = [];
    if (wide.h1Count !== 1) problems.push(`${wide.h1Count} h1 at 1440`);
    if (narrow.h1Count !== 1) problems.push(`${narrow.h1Count} h1 at 390`);

    if (route.variant === 'display') {
      // Pinned as a floor: the hero may grow, never shrink below its rank.
      const at1440 = Number.parseFloat(wide.size ?? '0');
      const at390 = Number.parseFloat(narrow.size ?? '0');
      if (!(at1440 >= expect.at1440)) problems.push(`title ${wide.size} < ${expect.at1440}px`);
      if (!(at390 >= expect.at390)) problems.push(`title ${narrow.size} < ${expect.at390}px`);
    } else {
      if (wide.size !== expect.at1440) problems.push(`title ${wide.size} ≠ ${expect.at1440}`);
      if (narrow.size !== expect.at390) problems.push(`title ${narrow.size} ≠ ${expect.at390}`);
    }
    // A single-child page has no inter-block gap to measure; that is not a
    // rhythm failure, it is a page with one block.
    if (!route.auth && wide.childCount > 1 && wide.gap !== EXPECTED.gap.at1440) {
      problems.push(`gap ${wide.gap} ≠ ${EXPECTED.gap.at1440}`);
    }
    if (!route.auth && narrow.childCount > 1 && narrow.gap !== EXPECTED.gap.at390) {
      problems.push(`gap ${narrow.gap} ≠ ${EXPECTED.gap.at390}`);
    }
    if (wide.overflow > 0) problems.push(`overflow ${wide.overflow}px at 1440`);
    if (narrow.overflow > 0) problems.push(`overflow ${narrow.overflow}px at 390`);

    if (problems.length) failures.push(`${route.path}: ${problems.join('; ')}`);

    console.log(
      pad(route.path, 52),
      pad(wide.h1Count, 4),
      pad(wide.size, 6),
      pad(narrow.size, 6),
      wide.back,
      problems.length ? `  ← ${problems.join('; ')}` : '',
    );
  }

  await browser.close();

  console.log('');
  if (failures.length) {
    console.error(`FAIL — ${failures.length} route(s) break the page contract:`);
    for (const failure of failures) console.error(`  ${failure}`);
    process.exit(1);
  }
  console.log('OK — every route renders one h1 at the contract size and rhythm.');
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
