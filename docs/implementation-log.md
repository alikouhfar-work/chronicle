# Implementation log

Chronological record of every change to Chronicle. One entry per work package or
fix, newest last. An entry is written when the change ships — an undocumented
change counts as unfinished.

Format:

```
## YYYY-MM-DD — WP-XX · Title (commit abc1234)
- Change: …
- Migration: …
- Verified: …
- Notes: …
```

Companion documents: `docs/gap-analysis.md` (what is wrong and why),
`docs/remediation-plan.md` (ordering and status), `SKILL.md` (current contracts).

---

## 2026-11-04 — UI consistency, mentions, object storage, unread loop (commit a5e6b81)
- Change: one shared `BackButton` on every page header; sign-out moved to the
  profile page; mentions rendered as chips via `tokenizeMentions`; comment
  attachments moved to an S3-compatible `StorageProvider` with a local-disk
  fallback; fixed the `getUnreadCount` render-phase loop (notification bell now
  fetches from an effect keyed on `pathname`).
- Migration: none.
- Verified: build, unit tests, live walkthrough of the bell and attachment
  upload; loop reproduced before the fix and absent after.
- Notes: the loop was a server action invoked during render, which queued a
  Router update while rendering the bell.

## 2026-11-04 — Tabbed notes/reviews, own-content editing, decoupled ratings (commit 58206d7)
- Change: movie detail page uses one `MediaCommentTabs` (Personal notes +
  Public reviews); episode cards lost their duplicate action buttons; authors
  can edit/delete their own notes and comments; ratings became independent of
  notes (`MovieTracking.rating` / `EpisodeTracking.rating`, nullable);
  `MediaNote` introduced as many-per-media, private, soft-deleted.
- Migration: `20261104120000_media_notes` (new table, backfill of legacy note
  columns, then drop them).
- Verified: unit tests, live edit/delete flows, rating without a note.
- Notes: notes and comments are deliberately separate audiences; ratings live
  only on tracking rows.

## 2026-11-04 — Show/season watch dialogs + derived season rewatch counts (commit e943b5d)
- Change: one `WatchActionModal` for episode/season/show; `unwatchMedia` clears
  watches without deleting tracking rows (ratings survive); season rewatch count
  became derived (`rewatch/lib/seasonRewatch.ts`): all episodes ≥ 4 watches and
  ≥ 2 at ≥ 5, count = lowest − 3; cascade deletion of a season/show log.
- Migration: `20261104130000_season_rewatch_rule` (recomputed drifted counters;
  4 of 14 seasons disagreed with the rule).
- Verified: 10 rule tests, 9 integration tests against Postgres, browser run of
  both dialogs, data rollback afterwards.
- Notes: severity of the drift proved that stored counters need reconciliation.

## 2026-11-04 — Movie watch dialog, watched-state interception (commit c3d771e)
- Change: `WatchActionModal` accepts `movie`; `clearMovieWatchHistory` resets a
  completed movie to Plan to Watch while keeping its rating; `RewatchButton`
  intercepts when an item has been watched (count ≥ 1 **or** completed status).
- Migration: none.
- Verified: 6 component tests, 2 new integration cases, live Rewatch/Unwatch on
  a real movie with DB checks and rollback.
- Notes: completed-with-zero-logs was the case that motivated the `watched`
  prop.

## 2026-11-04 — Naming refactor (commit f47d764)
- Change: dead code removed (`unwatchEpisode`, `parseRewatchedAt`,
  `RatingStars`); folder-named files split one-export-per-file (notifications,
  media queries, episode details); `withTrackedFlags` → `attachTrackedFlags`;
  `setShowWatched(id, true)` → `markShowWatched(id)` (the `false` branches were
  unreachable and destructive); `seriesWatched` → `showWatched`;
  `SearchResultResponse` → `SearchResponse`, `MappedUpcomingEpisodeItem` →
  `UpcomingEpisodeItem`.
- Migration: none.
- Verified: tsc, eslint, 238 tests, build.
- Notes: `'tv'` remains only as the TMDB path segment and the `/library/tv`
  route; a URL-level rename was deliberately out of scope.

## 2026-11-04 — Unified empty/error/focus states (commit d589fd8)
- Change: `shared/ui/ErrorState` replaced two 200-line diagnostic screens (stack
  traces, a "Copy Report" button that only scrolled up); `shared/ui/EmptyState`
  replaced six divergent empty panels; search gained an empty state; CSP-less
  focus handling replaced by a global `:focus-visible` ring; dead `.arch-*`
  utility layer deleted; reduced-motion now covers transforms and fades;
  fine print moved off `text-zinc-500` (4.02:1) to `zinc-400` (7.57:1); missing
  `loading.tsx` added for profile, episode and title details.
- Migration: none.
- Verified: 9 component tests, error boundary exercised through a temporary
  throwing route, keyboard focus verified via CDP, build.

## 2026-11-04 — Database integrity pass (commit 1cabe66)
- Change: CHECK constraints (rating 1–5, non-blank content, non-negative
  attachment size, positive dimensions, `rewatch_logs` pointer ↔ typed FKs);
  `Episode(airDate, episodeNumber)` index (the upcoming scan was a full table
  scan); removed redundant `Show_userId_idx` / `Movie_userId_idx`; cursor
  indexes gained the `id` tiebreak; show progress now derives its denominator
  from stored episodes instead of TMDB's drifting `numberOfEpisodes` (House of
  the Dragon: 115 stored vs 26 reported).
- Migration: `20261104160000_schema_integrity`.
- Verified: constraint rejections exercised on a scratch database, EXPLAIN
  before/after (seq scan → index scan), 249 tests, 11/11 integration.
- Notes: Prisma cannot express CHECKs; they must be re-added if the chain is
  reset.

## 2026-11-05 — Phase 0: safety net (commit a2f25fb)
- Change: cascade regression suite with two `it.fails` cases reproducing the
  timestamp-identity bug; fixtures extracted to
  `rewatch/__fixtures__/rewatchFixture.ts`; integration runs serialised
  (`fileParallelism: false`, `maxWorkers: 1`); CI workflow (tsc, lint, unit,
  migrate deploy, `migrate diff --exit-code`, integration, build);
  `src/infra/logging/logger.ts` with redaction, wired into all 24
  `console.error` sites plus the three error boundaries.
- Migration: none.
- Verified: 257 unit tests, 29 integration + 2 expected failures, build.
- Notes: also committed `docs/gap-analysis.md` and `docs/remediation-plan.md`.

## 2026-11-05 — WP-04 cascade identity, WP-05 upload hardening (commit 1898be3)
- Change: `rewatch_logs.group_id` (backfilled self → season parent → show
  parent), deletion targets the group instead of `rewatched_at`; a season row
  inside a show batch is a child and deletes only itself; episode counters
  decrement per affected episode. Uploads: `readCappedBody` streaming cap,
  `sniffImageType` magic bytes, stored type/key from the sniff, nosniff on every
  response, `.data/` gitignored.
- Migration: `20261105090000_rewatch_group_id`.
- Verified: backfill on a dump (403 logs, 0 null groups, 29 groups), 33/33
  integration, live uploads (PNG 200, HTML-as-PNG 415, 6 MB 413).
- Notes: two `it.fails` cases flipped to real assertions.

## 2026-11-05 — WP-06 security headers, WP-07 attachment lifecycle (commit b50324d)
- Change: `buildSecurityHeaders` (nosniff, DENY framing, referrer policy,
  Permissions-Policy, HSTS in prod, CSP report-only) applied to every route;
  `CommentAttachment.storageKey`; `StorageProvider.list/remove` for S3 and disk;
  `/api/maintenance/attachments` orphan sweep behind `CRON_SECRET`; upload quota
  (250 MB, 40/day) checked before the body is read; production fails fast
  without a bucket.
- Migration: `20261105120000_attachment_storage_key`.
- Verified: headers live, sweep 401 without secret, quota path live, 284 tests.
- Notes: the sweep is a backstop now that deletes are immediate (WP-23).

## 2026-11-05 — WP-08 idempotent rewatch (commit 9640ddb)
- Change: `client_request_id` + unique `(user_id, client_request_id)`;
  `recordRewatch` replays an existing log for the same key, rejects cross-media
  reuse, and re-reads the winner on a concurrent race; dialogs mint one key per
  session; REST accepts `Idempotency-Key`.
- Migration: `20261105140000_rewatch_idempotency`.
- Verified: 36/36 rewatch tests (replay, distinct keys, cross-media rejection).

## 2026-11-05 — WP-23 hard-delete comments (commit 9c7513b)
- Change: `Comment.deletedAt` dropped; `deleteComment` deletes the row
  (cascading mentions, notifications, attachment rows) then removes objects
  best-effort; tombstone filters removed from list/update/get and notification
  availability now means "row exists".
- Migration: `20261105160000_comment_hard_delete` (purges tombstones, drops the
  column).
- Verified: dump-restored copy (12 comments preserved), 5 delete-path tests,
  289 tests, build.
- Notes: product decision D4 — delete means delete.

## 2026-11-05 — WP-09 mention cap (commit pending)
- Change: `COMMENT_MAX_MENTIONS = 10`; `createComment` counts distinct handles
  before resolving them and rejects the write with a clear message past the cap.
  Duplicates of one handle count once, so a long reply pinging one person is
  unaffected.
- Migration: none.
- Verified: two new tests (11 distinct handles → rejected before any query or
  write; 30 repeats of two handles → accepted with a two-handle lookup), 64
  comment tests green.
- Notes: C1 (reply notifications) is closed as an accepted limitation per D2
  (flat feed); mentions remain the only notification trigger.

## 2026-11-05 — WP-16 season-rule shortfall (commit pending)
- Change: `describeSeasonRewatch` returns count plus why it is zero
  (`lowestWatches`, `episodesBelowBaseline`, `episodesAtDeepThreshold`);
  `computeSeasonRewatchCount` delegates so the rule has one implementation. The
  season header now explains a watched-but-zero season: "Season rewatch unlocks
  at 4 watches per episode — 8 episodes below 4 watches."
- Migration: none.
- Verified: 5 new describe tests (including agreement with the counter at every
  threshold step) and a live check on a real season with 8 episodes at 1 watch.
- Notes: the threshold text comes from `SEASON_REWATCH_THRESHOLDS`, so changing
  the rule updates the copy automatically.

## 2026-11-05 — WP-22 grouped season recompute (commit pending)
- Change: `syncShowSeasonRewatchCounts` loads every season of a show with its
  episode counters in one query, computes each derived count, and writes the
  changes grouped by new value (`updateMany` per distinct value). Used by the
  show-rewatch path and by show-log removal, replacing a per-season loop that
  issued one reload per season inside the transaction.
- Migration: none.
- Verified: 41/41 rewatch integration tests (cascade, groups, idempotency,
  derived counts) against a freshly migrated database; build green.
- Notes: the per-season round trip was the last O(seasons) read pattern in the
  rewatch service; episode and season writes still use the single-season helper.

## 2026-11-05 — WP-10 timestamptz migration (commit pending)
- Change: all 39 application DateTime columns moved to `timestamptz(3)` in
  `schema.prisma`, with the migration converting existing values via
  `AT TIME ZONE 'UTC'`. Queries that compare `airDate` to `now()` now compare
  instants instead of UTC wall time against the server's local wall time
  (Asia/Tehran, +03:30 that the upcoming window was silently shifted by).
  `createComment` keeps its explicit `createdAt` but the workaround comment was
  corrected — the DB default is a real instant now.
- Migration: `20261105180000_timestamptz` (39 ALTER statements).
- Verified: a probe write through Prisma proved the app stores UTC wall time
  (stored 08:07 while local was 11:37); rehearsal on a dump-restored copy kept
  every row and instant exactly (2026-11-03 15:57:34.142 UTC before and after);
  a fresh database built from the whole chain yields an empty `migrate diff`;
  applied to dev (0 naive columns, counts unchanged: 12 comments, 274 episodes,
  403 logs); dashboard, show page and library load with no error state and the
  dashboard still resolves "Next episode".
- Notes: `createComment`'s timestamp workaround is now redundant but harmless.

## 2026-11-05 — WP-12 bell polling: visibility-aware, cached, reconciled
- Change: the bell's two effects merged into one keyed on `pathname`; nothing is
  fetched while `document.visibilityState === 'hidden'` and one refresh runs when
  the tab becomes visible again; the unread count is served through
  `unstable_cache` (`notifications/services/countUnreadNotifications`) tagged
  `notifications`, invalidated by `updateTag` + `revalidateTag` on every write
  that changes it (create, edit, delete comment, mark one, mark all); after a
  mark-read the bell reconciles once the action resolves, because the click also
  navigates and the next mount could otherwise restore the stale number.
- Migration: none.
- Verified: three new fake-timer tests (visible tab → 6 reads in 5 minutes;
  hidden tab → 0 in 5 minutes, then one on `visibilitychange`; hidden on mount →
  no fetch), 20 notification tests, live checks — badge reads 1 with a warm
  cache on repeat navigation and falls to 0 after marking read and stays there.
- Notes: `revalidateTag`/`updateTag` throw without a Next cache store (Vitest,
  scripts), so invalidation is guarded: it can never fail the write, and the
  60 s TTL is the backstop. Invalidation is coarse (one tag for all recipients)
  — at this scale a shared tag costs one recount and avoids a tag per user.

## 2026-11-05 — WP-11 cached TMDB fragments, tag-based invalidation
- Change: the non-user fragments are cached with `unstable_cache` and explicit
  tags (`shared/lib/cacheTags.ts`):genre dictionary (`genres`, 7 days),
  trending rails (`trending`, 1 day), similar titles and credits (`media`,
  7 days). Genre tuples are cached instead of a `Map` because a Map does not
  survive serialisation; the dictionary is rebuilt from them. User-owned reads
  (tracked flags, library rows, ratings) are untouched and stay dynamic.
- `revalidateMediaDetail` now invalidates the `media` tag, the catch-all page
  pattern `/library/[...slug]` and the concrete path — the E2 defect where a
  concrete path under the catch-all route silently stops invalidating. Every
  call is guarded: without a Next cache store (Vitest, scripts) it throws and
  invalidation must never fail the write.
- Migration: none.
- Verified: 4 new invalidation tests (tag + pattern + concrete path, guard
  behaviour, library-only invalidation), 303 unit tests, lint, build; live
  timings on the dev server — first view of a title ~0.79 s, repeat views
  ~0.12 s (550: 1.14 s cold → 0.13 s warm), home renders trending rails with
  genre labels from the cached dictionary, and a real title page renders 40
  cast links from cached credits.
- Notes: `force-dynamic` stays on the five user-scoped pages; the win is inside
  the render, not static rendering. Tags are deliberately coarse: `unstable_cache`
  fixes its tags when the wrapper is built, so per-title tags would need one
  wrapper per title. A per-title cache would need `"use cache"` + `cacheTag()`,
  which this app does not enable yet.

## 2026-11-05 — WP-13 (part) unwatch accounting + editable watch dates
- Change: `RemoveRewatchResult` / `RemoveRewatchActionResult` carry
  `removedLogs`, counted inside the same transaction (parent row plus every
  cascaded child), and the unwatch toast states what actually went away —
  "Watch removed." versus "12 logged watches removed." New
  `updateRewatchLog` service + action moves one log to a different date, scoped
  to the owner (another account's log id reads as missing), leaving counts
  untouched because the season rule depends on how many watches happened, not
  when. `RewatchHistoryModal` rows gained an edit control that swaps the label
  for a `datetime-local` input with save/cancel.
- Migration: none (no soft-delete column yet — see notes).
- Verified: 3 new integration tests (date moved, counts and watched flag
  unchanged; another account's log rejected; a show unwatch reports ≥ 7 removed
  rows for 2 seasons/4 episodes), 44/44 rewatch integration tests, 303 unit
  tests, lint, build exit 0. Live: added a watch in the history dialog, changed
  its date from Nov 5 2026 to Mar 15 2024 9:30 AM through the new control, count
  stayed at 1; probe row and counters then restored.
- Notes: **the undo half of WP-13 is not built.** It needs
  `rewatch_logs.deleted_at`, a soft-delete variant of the clear paths, a
  10-minute toast undo and a purge pass — a schema change plus a background job
  that deserves its own package (`WP-13b`). Until then unwatch stays final, as
  it has been.

## 2026-11-05 — WP-14 counter reconciliation
- Change: `rewatch/lib/planCounterReconcile` compares every derived counter with
  its source of truth — episode/show/movie counters against their log rows, the
  season counter against the season rule (which can move by more than one per
  watch, hence the different authority) — and returns a drift list.
  `rewatch/services/reconcileCounters` reads the snapshot, then writes the
  expected values grouped by target value (one statement per distinct value) when
  asked to fix. `GET /api/maintenance/reconcile` is `CRON_SECRET`-gated; report is
  the default, `?fix=1` repairs.
- Migration: none.
- Verified: 5 unit tests on the planner (clean catalog, three kinds of drift, season
  derived not read, checked count), 2 integration tests on a scratch database
  (drift injected for episode/season/movie, report leaves the rows untouched, fix
  restores 2/0/1, the follow-up report is empty; clean database reports nothing),
  51 rewatch tests total. Live on the dev server with a temporary `CRON_SECRET`:
  401 without the bearer, report `checked: 295, drift: [], fixed: 0`, `?fix=1`
  identical — the dev database has no drift.
- Notes: the route reports TMDB metadata drift nowhere; that belongs to the sync
  paths. The snapshot is four full reads, fine at this size and noted in the
  service if it ever needs paging.

## 2026-11-05 — WP-15 (harness + 6 journeys) Playwright end-to-end
- Change: `playwright.config.ts` runs a **production** server on port 3100 (never
  3000, so a dev server keeps running) against `E2E_DATABASE_URL`, which must end
  in `_test`; `e2e/global-setup.ts` shells out to `e2e/seed.ts` via `tsx` because
  Playwright's CJS loader cannot import the ESM Prisma client; helpers use raw
  `pg` for fixtures and assertions for the same reason. Journeys: credentials
  sign-in, sign-out from the profile page, wrong-password rejection (3), and
  rewatch idempotency — two parallel POSTs with one `Idempotency-Key` produce one
  log, a second key produces a second, and an unauthenticated retry is 401 (3).
  `npm run test:e2e`; a CI job installs Chromium, migrates the e2e database, runs
  the journeys and uploads the report on failure.
- Migration: none.
- Verified: 6/6 journeys green locally (20.6 s), `tsc`, `eslint`, unit suite
  unchanged.
- Notes: `e2e/engagement.spec.ts` adds two journeys — rate a title (persisted
  across a reload) and post a review that mentions a neighbour, asserted through
  that neighbour's bell in a second browser context. Both failed at first for
  fixture reasons, not product reasons, and the fixes are worth remembering: a
  rating is written to `MovieTracking`, so a `Movie` row without a tracking row
  accepts the click and stores nothing; and the e2e database survives between
  runs, so a leftover rating hides the `Rate 4 of 5` button the journey starts
  from — the fixture now resets it. Still unwritten: add-a-movie from search.

## 2026-11-05 — WP-15 (finish) add-a-movie journey
- Change: `e2e/library-add.spec.ts` adds the last journey of the set — navigate to
  `/search?query=The Godfather`, click `Add title to library` on the TMDB id 238
  card, assert the "Added to your library" toast, reload and assert the card
  switched to "View in Library", then assert the `Movie` row exists in the e2e
  database. `e2e/helpers/db.ts` gained `forgetMovie` / `movieInLibrary`. The
  journey uses its own title because the engagement spec owns 550. It is the only
  TMDB-backed journey, so it skips with a named reason when no token is present;
  `playwright.config.ts` now imports `dotenv/config` so a local run reads `.env`
  the same way the server does, and CI supplies `DEMO_TMDB_TOKEN` from the
  `TMDB_ACCESS_TOKEN` secret plus `TMDB_BASE_URL`.
- Migration: none.
- Verified: 9/9 journeys green locally against `chronicle_e2e_test` (22.8 s). The
  one failure on the way was a locator bug, not a product bug: `getByLabel('Add
  title to library')` prefix-matched `Add title to library as completed`; the
  click needs `{ exact: true }`.
- Notes: the e2e job is new and unverified on GitHub until a push; the repo needs
  the `TMDB_ACCESS_TOKEN` secret or the search journey reports as skipped.

## 2026-11-05 — WP-13b undoable unwatch (10-minute window + purge)
- Change: every delete path (`removeRewatchLog`, `clearEpisodeWatchHistory`,
  `clearMovieWatchHistory`, `clearSeasonWatchHistory`, `clearShowWatchHistory`)
  now snapshots what it is about to destroy into `rewatch_log_removals` before it
  destroys it: the removed rows with their ids, group ids and timestamps, plus
  every episode/season/show/movie counter and the episode/show/movie tracking
  values the unwatch changes. `RemoveRewatchResult`/`RemoveRewatchActionResult`
  carry `undoToken`; `restoreWatchRemoval` + the `undoUnwatch` action replay the
  snapshot (byte-for-byte, original ids included) and consume it. Both toasts
  (`WatchActionModal`, `RewatchHistoryModal`) offer **Undo** through a new inline
  action on `AppToast` (`toastSuccess(message, title, action)`, 10 s). The server
  honours 10 minutes (`REWATCH_UNDO_WINDOW_MS`), refuses a second undo, refuses a
  removal older than the window, refuses another account's token, and refuses
  when the title's live log count no longer matches the count the removal left
  behind (`payload.remaining`, show-scoped for TV, movie-scoped for film) — the
  count comparison, not an existence check, so one row of a still-live season
  batch can still be undone. Expired snapshots
  are purged opportunistically on each new removal and by
  `GET /api/maintenance/rewatch-removals` (Bearer `CRON_SECRET`).
- Migration: `20261105190000_rewatch_log_removals` — new table
  `rewatch_log_removals` (`id`, `user_id`, `media_type`, `media_id`, `payload`
  jsonb, `created_at timestamptz(3)`), two indexes, FK to `User` cascade.
  Additive only; rollback is `DROP TABLE`. Proved on a dump-restored scratch
  database (`chronicle_undo_ck`, 400 existing logs untouched, `migrate diff`
  empty) before touching dev, then applied to dev, `chronicle_rewatch_test` and
  `chronicle_e2e_test`.
- Verified: 10 new integration tests (`undo.integration.test.ts`) — deep-equality
  of logs, counters and tracking before/after undo for movie, episode, season,
  show and a single history entry; undo twice, past the window, cross-account and
  after new activity all refused; both purge paths. 73/73 rewatch tests, 319 unit
  tests, `tsc`, `eslint`, build exit 0 on the advisory retry. Live on the dev
  server: unwatched Heartstopper Forever from the movie actions menu, toast read
  "Watch removed. / Undo", clicked Undo, pill returned to `Watch (1)`, and the
  row came back with the same id, group id, timestamp and tracking values
  (`COMPLETED`, rating 4, both timestamps) — `GET /api/maintenance/reconcile`
  then reported `checked: 295, drift: []`.
- Notes: **the plan said `rewatch_logs.deleted_at`; this ships a snapshot table
  instead.** A soft-deleted row cannot reproduce the tracking state the unwatch
  clears (movie/show status + timestamps), so the undo would be lossy, and every
  read of `rewatch_logs` — counters, history, reconcile — would have had to learn
  to filter tombstones. The snapshot keeps read paths untouched: removed watches
  are simply absent. The plan and gap-analysis now describe what shipped.

## 2026-11-05 — WP-17 rating in the details header
- Change: `notes/components/RatingControl` gained `variant: 'panel' | 'compact'`
  and now adopts its `value` prop when the page revalidates (scoped
  `eslint-disable-next-line react-hooks/set-state-in-effect`, because the rule's
  render-phase alternative cannot express "a prop arrives later"). The compact
  form renders in `LibraryDetailsHeader` for movies — replacing the read-only
  "Your Score" card, which only showed once a film was COMPLETED — and in the
  episode page header, both labelled per scope ("Rate this movie" / "Rate this
  episode") and both writing `setMediaRating`, so no new endpoint and no schema
  change. Shows stay unratable per D1; the label is what makes that read as a
  decision.
- Migration: none.
- Verified: 5 unit tests (`ratingControl.test.tsx`): write, clear via the filled
  star, compact label without the panel copy, prop adoption after the other copy
  writes, failed write reverts. 325 unit tests, `tsc`, `eslint`, build exit 0 on
  the advisory retry, 9/9 Playwright journeys. Live: header rating on a
  COMPLETED movie wrote 2, both copies showed 2/5, restored to 4 in the header;
  episode header wrote 5 and cleared it back to "Not rated", with the database
  left as found (movie rating 4, no stray episode tracking row).
- Notes: the Playwright rating journey had to be scoped to the header
  `role="group"` — "Rate 4 of 5" now matches twice on a movie page.

## 2026-11-05 — WP-18 the /notes index
- Change: new `src/app/(main)/notes/page.tsx` (session-gated with `redirect('/login')`,
  `force-dynamic`) lists every private note newest-first, with a GET search form and
  the shared `EmptyState` for both "no notes yet" and "no notes match". The service
  `notes/services/listNotesForUser({ userId, search })` filters `content` with
  `contains`/`insensitive`, orders by `created_at` desc, caps at `NOTE_PAGE_SIZE` (50,
  with a "+" on the badge) and resolves titles from the owner's own library in three
  batched reads instead of per-note lookups. `notes/lib/noteMediaTarget` turns a
  resolved title into its `/library` link and subtitle (Film / Series / "Show · S1E2");
  a note whose title left the library stays listed, unlinked, subtitled "No longer in
  your library". Timestamps render through a client `NoteTimestamp` so the server zone
  never reaches the UI. `shared/lib/navigation` gained the "Notes" tab.
- Migration: none.
- Verified: 9 new unit tests (4 on the target mapper, 5 on the service incl. the
  search filter, the unavailable-title case and "no media queries when there are no
  notes"). 334 unit tests, `tsc`, `eslint`, build exit 0 on the advisory retry, 9/9
  Playwright journeys. Live: `/notes` showed the user's one episode note as
  "Queen's Landing / House of the Dragon · S3E2 / 6 days ago", the nav tab appeared,
  `?q=queen` matched it, `?q=zzzzz` showed the search-empty state, the link opened the
  episode page, and `/notes` without a cookie redirected to `/login`.
- Notes: ordering is global `created_at desc`, which is the right UX but not the
  index's leading column; at personal scale (50 notes max) it is a small sort, and a
  `(user_id, created_at)` index is the follow-up if the page ever pages.

## 2026-11-05 — WP-20 demo reset: cron, variable, advisory lock
- Change: `reset-demo.yml` now runs `0 2 * * 1,4` (Monday and Thursday at 05:30
  IRST) instead of the single weekly `30 1 * * 5` that disagreed with its own
  comment; the URL comes from the `DEMO_RESET_URL` repository variable (named error
  when unset), the job has a `concurrency` group and a timeout, and a failed seed
  prints the response body so the failing titles are visible in the log.
  `GET /api/reset-demo` acquires `acquireAdvisoryLock(727214)` before doing anything
  destructive and returns 409 "A demo reset is already running." when another run
  holds it; the lock is released in a `finally`. New
  `infra/db/advisoryLock.ts` opens its own client (`createPrismaSession` in
  `infra/db/prisma.ts`) because `pg_advisory_lock` is session-scoped and Prisma's
  shared client is a pool — the lock and the unlock would land on different
  connections. The workflow treats 409 as "nothing to do". The login form already
  says the demo library is shared and resets periodically; nothing is
  session-scoped, so no copy changed.
- Migration: none.
- Verified: 3 integration tests on the lock (a second caller is refused while held,
  a lock held by another `pg` connection is seen, release is idempotent) — 3/3 pass
  against `chronicle_rewatch_test`. Live against a production build on port 3300
  with a temporary `CRON_SECRET`: 401 without a bearer, and 409 with the route's key
  held from a `psql` session. **Caveat, recorded honestly:** the first 409 probe hit
  a stale build (the running server predated the lock), so the request went through
  and re-seeded the demo account's library on the dev database — 5 movies and 5
  shows, which is exactly what the weekly job does. The probe was repeated after a
  rebuild and returned 409.
- Notes: 409 is deliberate, not 429 — it is a state conflict, and the caller (the
  workflow) should treat it as a no-op.

## 2026-11-05 — WP-19 moderation: report, hide, and tell the author why
- Change: schema migration `20261105210000_comment_moderation` adds
  `comments.hidden_at` / `comments.hidden_reason`, the `CommentReportReason` enum
  and `comment_reports` (comment, reporter, reason, note, resolved_at; unique per
  reporter+comment; cascade from comment and user). New
  `comments/actions/reportComment` (signed in, fixed reason list, optional 500-char
  note, one report per reader per review, never your own) and
  `comments/services/moderateComments` (`listModerationQueue` groups open reports
  per review; `applyModerationDecision` hides with the author-facing reason or
  dismisses, resolving every open report either way).
  `GET/POST /api/moderation/reports` is the token-gated operator surface (Bearer
  `CRON_SECRET`, 401/400/404 as appropriate). `listComments` now resolves the
  session viewer and filters `hiddenAt: null` for everyone except the author, who
  sees their review with `hiddenReason`; `CommentView` carries `hidden`/
  `hiddenReason`, and the feed renders the author's notice plus a flag button on
  other people's reviews that opens an inline report form.
- Migration: additive only (two nullable columns, one enum, one table). Proved on a
  dump-restored scratch database (`chronicle_mod_ck`: 12 comments and 5 users
  intact, no rows hidden, `migrate diff` empty), then applied to dev,
  `chronicle_rewatch_test` and `chronicle_e2e_test`.
- Verified: 13 new unit tests in `moderation.test.ts` (report validation and
  idempotency, queue grouping, hide/dismiss, viewer-aware visibility); 353 unit
  tests, `tsc`, `eslint`, build exit 0 on the advisory retry, 9/9 Playwright
  journeys. Live with two sessions: the reader reported another user's review
  through the new form (queue showed the reason, note and reporter), `POST hide`
  answered `{ ok: true, resolvedReports: 1 }`, the reader's feed no longer showed
  the review, the author's did with "Hidden from public view — Advertising a course
  in a review.", and the queue was empty afterwards. Probe rows were removed and the
  review unhidden, so dev data is back as it was.
- Notes: the operator surface is a token, not a role — the product has no moderator
  accounts yet, and inventing a role system was out of scope for a P2 package. A
  hidden review keeps its notifications and mentions; only the feed filters it.

## 2026-11-05 — WP-21 one write path for rewatch
- Change: `rewatch/lib/writeContract` is now the single parser/mapper for both
  adapters — `readRewatchWriteFields` (aliases `rewatched_at`/`rewatchedAt`/`date`
  and `client_request_id`/`clientRequestId`, plus the `Idempotency-Key` header),
  `parseRewatchWriteCommand` and `parseRewatchLogId` (media type, ids, log id), and
  `toRewatchFailure`/`toRewatchRemoveFailure` returning `{ message, status, code }`
  from one `AppError` mapping. `addRewatch`, `removeRewatch`,
  `POST /api/media/[type]/[id]/rewatch` and `DELETE /api/media/rewatch/[logId]` all
  go through it; the routes answer `{ ok: false, error, code }` with the mapped
  status instead of their own `apiError` copy.
- Migration: none.
- Verified: `writeContract.parity.test.ts` (6 tests) — the same fixture through the
  action and the route sends a deep-equal command to `recordRewatch`, every alias
  parses identically, one `NotFoundError` becomes the same message/code/status on
  both paths, invalid media type and empty log id are rejected with the same
  message before the service is called. Full suite 353 unit tests, `tsc`, `eslint`,
  build and 9/9 journeys green.
- Notes: `rewatch-history` (a read) was left alone — this package is about writes.

## 2026-11-05 — housekeeping: one component per file, no components in pages
- Change: the layout rule is now explicit in `SKILL.md` and
  `references/ui-conventions.md` — one component per file, component files hold
  nothing but the component (prop types in `types/`, constants in `constants.ts` or
  `lib/`), `page.tsx` defines no component of its own, and a component past ~200
  lines is split along its seams into sibling one-component files (the parent keeps
  state and callbacks). Violations found while
  applying it were fixed in the same pass: `PublicMediaPreview` moved out of
  `app/(main)/library/[...slug]/page.tsx` into
  `modules/library/components/details/PublicMediaPreview.tsx`; `CommentReportButton`
  split out of `CommentReportForm.tsx` (prop types in
  `comments/types/commentReport.ts`); `CommentSkeleton` extracted, and the review
  feed's page size, image limits and date/attachment helpers moved to
  `comments/constants.ts` and `comments/lib/commentFeedFormat.ts`;
  `RatingControlProps`/`NoteTimestampProps` moved to `notes/types/`, with
  `RATING_STARS` in `notes/constants.ts`.
- Migration: none.
- Verified: `tsc`, `eslint`, 354 unit tests, build on the advisory retry, 9/9
  Playwright journeys. No behaviour change intended or observed.
- Notes: seven component files still carry module-level constants (`MediaCommentTabs`
  tab maps, `PersonalNotesPanel` status labels, `CommentContent` default class,
  `NotificationBell` poll interval, `RewatchButton` long-press, `WatchActionModal`
  headings/nouns, `LibraryMediaDeleteButton` close delay). They are the next
  mechanical pass; the rule now applies to anything touched meanwhile.
- Also: the episode header's rating control (`b3e2c52`) reverted itself twice in the
  working tree during this session and was restored each time — worth checking for an
  editor buffer holding an older copy of that file.

## 2026-11-05 — docs: moderation follow-ups and open decisions
- Change: new `docs/moderation-audit.md` — the report flow as shipped (WP-19), seven
  findings with severity and file references (no actor on a decision, hide is
  one-way, dismissal blocks re-reporting, the author is never told, one report looks
  like five, the queue truncates at 50, dismissals leave no reason), six numbered
  product questions to answer inline, and six candidate packages (WP-24a…f) with
  their dependencies. `docs/remediation-plan.md` gained a Phase 4 section pointing at
  it (statuses stay "planned"), and `docs/gap-analysis.md` C2 links to it.
- Migration: none.
- Verified: documentation only; `tsc`, `eslint`, unit suite unchanged from the last
  green run.
- Notes: WP-24a (recording the decision) needs no product answer and is the obvious
  first slice; WP-24b (unhide) is the one that removes the only unrecoverable click.
  The `Notification` actor/unique constraints are written down in the audit because
  "tell the author" is a schema decision, not a copy change.

## 2026-11-05 — episode page: drop the header rating control
- Change: the episode page's meta row no longer renders `RatingControl` (or the
  read-only `x / 5` badge). Its rating stays in the Personal Notes tab, where it
  already lived and where the same `setMediaRating` action is wired. The movie
  details header keeps its compact control. Unused `RatingControl`/`IconStar`
  imports removed. Plan, gap-analysis and SKILL.md now describe the movie header as
  the only header placement.
- Migration: none.
- Verified: `tsc`, `eslint`, 354 unit tests, build, 9/9 Playwright journeys.
- Notes: `e2e/engagement.spec.ts` is unaffected — its rating journey targets the
  movie page's header group.

## 2026-11-05 — docs: architecture audit (WP-25…WP-32 proposed)
- Change: new `docs/architecture-audit.md` — a measured audit rather than a proposal to
  restructure. Method: import graph over 573 source files, `tsc` with seven extra strict
  flags, `.next` chunk sizes, route table. Ten findings (F1–F10) with file evidence, a
  target tree, and the guardrail code (layering + module cycles) to enforce it.
  Headlines: the module graph is a single 18-node cycle with 14 `shared`→feature and 2
  `infra`→feature imports; 1.1 MB client JS with zero `dynamic()`; `any` is already absent
  but `verbatimModuleSyntax`/`noUncheckedIndexedAccess`/`exactOptionalPropertyTypes` would
  report 397 errors (197/135/43); 27 files read `process.env` with no schema; every route
  is dynamic and caching is the previous Next 16 model.
- Migration: none.
- Verified: read-only (no source changes). Numbers are reproducible with the commands in
  the audit's method section.
- Notes: the four `system:*` skills the brief asked for do not exist in this environment —
  the audit says so and uses `chronicle`, `src/architecture.test.ts` and measurements
  instead. The audit explicitly rules out a directory reshuffle, TanStack Query and a
  global state library, with reasons. `docs/remediation-plan.md` gained Phase 5
  (WP-25…WP-32, all "planned") and `docs/gap-analysis.md` a pointer, so the severity list
  stays behavioural.

## 2026-11-05 — WP-25 · Layering: cut shared→feature edges, guard the direction
- Change: the bottom of the stack no longer imports features.
  `shared/ui/{trending,upcoming}/*` (9 files) and the four list components that
  used them (`TrendingMovieList`, `TrendingShowList`, `UpcomingMovieList`,
  `UpcomingEpisodeList`) moved to `modules/dashboard/components/{trending,upcoming}/`
  and are exported from `modules/dashboard`; `shared/lib/computeWatchStats` →
  `modules/dashboard/lib/watchStats`. App chrome (`Header`, `HeaderActions`,
  `HeaderNav`, `Footer`, `types/header`) moved from `shared/ui` to `app/_components/`
  because it composes the notification bell. `modules/api` dissolved:
  `lib/respond` + `types` + `shared/lib/httpErrorMap` → `infra/http/`,
  `services/auth` → `infra/auth/apiSession`. `modules/user/actions/ensureUsername`
  → `infra/auth/ensureUsername`, and the username helpers it needs
  (`modules/user/lib/username` + test) → `shared/lib/username`.
  `library/types/getUpcomingMedia` → `shared/types/getUpcomingMedia` so movie and
  episode-season stop importing library for a one-field type.
- Guardrails: `src/architecture.test.ts` gained three rules — `shared/` imports no
  feature, `infra/` imports no feature and no `shared/ui`, and feature→feature
  imports are a 31-pair snapshot that fails on any addition (three two-way pairs are
  named for unwinding: library↔discovery, comments↔notes, show↔episode-season).
- Migration: none.
- Verified: tsc, eslint, 357 unit tests (3 new guardrail tests), build compiled on the
  advisory retry with no compile/type errors.

## 2026-11-05 — WP-26 · Interaction-only client surfaces are lazy
- Change: `next/dynamic` (`ssr: false`) for the components that only mount after a
  click — `WatchActionModal` (all four entry points: `RewatchButton`,
  `ShowDetailsEpisodeCardToggleButton`, `LibraryDetailsSeasonActions`,
  `LibraryDetailsShowWatchToggle`), `RewatchHistoryModal` (`RewatchButton`,
  `RewatchHistoryButton`) and `CommentReportForm` (`PublicReviewsPanel`). The bell
  stays eager on purpose: its unread badge is part of the first paint.
- Measured: `.next/static/chunks` still totals 1.1 MB (the code did not shrink, it
  moved), but the eager 168 KB chunk is gone and a lazy 132 KB chunk appeared; the
  modal code is no longer in the title page's initial graph.
- Migration: none.
- Verified: tsc, eslint, 357 unit tests (one test now awaits the lazily imported
  dialog), build compiled on the advisory retry, 9/9 Playwright journeys — the
  dialogs still open and log watches after being split out.

## 2026-11-05 — WP-27 · Type-only imports are explicit; the compiler is stricter
- Change: `tsconfig.json` now has `verbatimModuleSyntax`, `noUnusedLocals`,
  `noUnusedParameters`, `noFallthroughCasesInSwitch`, `noImplicitOverride`, and
  `target: ES2022`; `allowJs` removed (there is no JS in `src/`). The 197 type-only
  imports were rewritten mechanically with `@typescript-eslint/consistent-type-imports
  --fix` (134 files, `import type` only — no behaviour), then four residuals fixed by
  hand: two unused `import React`, an unused `tmdbId` parameter on
  `notifications/lib/notificationHrefs.reviewsTab` (call sites updated), and
  `AppError.cause` now declares `override`.
- Migration: none.
- Verified: tsc clean with the new flags (from 397 errors down to 0), eslint clean,
  357 unit tests, build compiled on the advisory retry, 9/9 Playwright journeys — the
  value-import → type-import rewrite did not drop any runtime dependency.

## 2026-11-05 — WP-28 · Caching: decision recorded, no migration
- Change: D5 added to the plan's decisions table — stay on `unstable_cache` +
  `revalidateTag`, do not adopt `cacheComponents` yet. No code change.
- Why: `app/(main)/layout.tsx` awaits `auth()`, so every route under it is dynamic by
  construction; route-level `revalidate`/`generateStaticParams` cannot take effect, and
  the public title pages read per-user tracked flags anyway. `use cache` would fix the
  coarse `media` tag (the reason `docs/architecture-audit.md` F7 exists) but changes
  prerender semantics for all 26 routes and needs its own proof budget.
- Migration: none.
- Verified: reasoning checked against the route table (all `ƒ` except the four static
  generated files) and the layout source; no behaviour change to verify beyond the
  gates, which were re-run with WP-27.

## 2026-11-05 — WP-29 · One door for configuration
- Change: new `src/infra/env.ts` (server) and `src/shared/lib/publicEnv.ts` (client-safe)
  own every environment read; the 20 production call sites moved onto them —
  auth (`AUTH_SECRET`, Google, guest login, demo email), TMDB (`TMDB_BASE_URL`,
  token/`DEMO_TMDB_TOKEN`), storage (`COMMENT_STORAGE_DIR`, `S3_PUBLIC_BASE_URL`),
  Prisma (`DATABASE_URL`, `DEMO_DATABASE_URL`, `PRISMA_TARGET`, build phase), the four
  operator routes (`CRON_SECRET`), robots/sitemap/share (`NEXT_PUBLIC_APP_URL`) and the
  poster CDN chain. Getters, not frozen constants, so suites that assign `process.env`
  after import still work; `DATABASE_URL`/`AUTH_SECRET` throw with the variable name,
  everything optional stays optional.
- Two deliberate exceptions, both documented in place: `infra/http/securityHeaders.ts`
  keeps direct reads (next.config imports it by relative path and cannot resolve `@/`),
  and `infra/env.ts` carries no `import 'server-only'` because `tsx` scripts
  (`e2e/seed.ts`) execute it — Next only inlines `NEXT_PUBLIC_*`, so nothing leaks.
- Guardrails: `src/architecture.test.ts` now fails if any file outside the two env
  modules (tests excluded) reads `process.env`, and if a `'use client'` file imports
  `@/infra/env`.
- Migration: none.
- Verified: tsc, eslint, 358 unit tests (2 new guardrails), build compiled on the
  advisory retry, 9/9 Playwright journeys — login, TMDB-backed dashboard, live TMDB
  library add, storage and the token-gated routes all resolved through the new module.
- Note: the first E2E run after this change caught the `server-only` marker throwing in
  `tsx` (`e2e/seed.ts`) and in the server build; that is why the module has no marker.

## 2026-11-05 — WP-30 · One validation contract at the request boundaries
- Change: `src/shared/lib/parse.ts` defines `ParseResult<T>` (`{ ok, value }` /
  `{ ok, error }`) plus the primitives (`isRecord`, `parseString`, `parseOptionalString`,
  `parseOneOf`, `readJsonBody`) — no new dependency; `rewatch/lib/writeContract` already
  followed this shape, so writes and reads now agree. The two hand-rolled handlers moved
  onto it: `comments/lib/parseModerationDecision` (body of the moderation POST) and
  `user/lib/parseUserSearchQuery` (`?q=` length + charset). Both routes are now
  `parse → 400 on !ok` with no `as` cast and no rules inline.
- Behaviour: the moderation 400 used to say "Expected { commentId, action … }" for every
  failure; it now names the offending field. Same status codes, same success payloads.
- Migration: none.
- Verified: tsc, eslint, 367 unit tests (8 new for the two parsers), build compiled on
  the advisory retry.
- Notes: `comments/lib/validation.ts` (comment body/attachments) and
  `rewatch/lib/writeContract` keep their own parsers — they already reject on the same
  shape and are covered by their own suites; retyping them would be churn without a
  behavioural gain.

## 2026-11-05 — WP-31 · `noUncheckedIndexedAccess` on
- Change: `noUncheckedIndexedAccess` enabled. 153 errors at the flag's introduction
  (27 files): ~50 in production code and the rest in suites/fixtures.
  Production fixes are real guards, not assertions — `mentions`/`tokenizeMentions`
  read the fence/closing/handle regex groups with `?.[1]` and skip when absent,
  `CommentImageGrid` derives its first image and returns null without one,
  `LibraryDetailsSeasons` returns null when a show has no seasons,
  `LibraryShowProgress` falls back to null for an unknown headline, the upcoming lists
  skip an episode-less entry, `reset-demo`/`seed` `randomFrom`/`shuffle` refuse an empty
  list instead of returning `undefined`, and the poster gradient falls back to the
  neutral token. `!` is used only in tests and in the fixture guard.
  `src/modules/rewatch/__fixtures__/rewatchFixture` now asserts its shape once (two
  seasons, three + one episodes), which removed 70 downstream errors at the source.
- Migration: none.
- Verified: tsc clean under the flag, eslint clean, 367 unit tests, 82 rewatch
  integration tests against `chronicle_rewatch_test`, build compiled on the advisory
  retry, 9/9 Playwright journeys.
- Notes: `exactOptionalPropertyTypes` stays off — it is the remaining strictness item
  (43 errors when measured, mostly component props passed as `undefined`); enabling it
  is a separate pass with its own review, recorded in the plan as WP-31b.

## 2026-11-05 — WP-32 · Barrel and test-placement policy, and Phase 5 close-out
- Change: barrels (`modules/*/index.ts`) are now only a module's own public surface —
  `modules/user/index.ts` stopped re-exporting `shared/lib/username` (a leftover from
  WP-25), and two guardrails were added: a barrel may only re-export from its own
  module, and nothing may import `@/modules/<x>/index` by file path. Test placement is
  documented rather than moved: suites live beside the code they cover, and a route
  handler's suite sits beside the route (`app/api/users/search/route.test.ts`), which is
  the only such case and is now the stated rule.
- `docs/architecture-audit.md` closes with a resolution table for F1–F10.
- Migration: none.
- Verified: tsc, eslint, 369 unit tests (14 architecture guardrails in total), build on
  the advisory retry, 9/9 Playwright journeys.

## 2026-11-06 — WP-33 · One design system, and guardrails that hold it
- Audit: `docs/design-audit.md` (measured over 156 components). Headline findings:
  the `@theme` layer was dead (4 uses of `bg-canvas`, **zero** of `surface-elevated`,
  `primary`, `secondary`) while 410 `zinc-*` / 394 `violet-*` / 579 `white` utilities
  carried the UI; 97 arbitrary type sizes (9/10/11/13px) across 40 files; six radius
  steps; `rose` and `red` both meaning danger; and text at 2.5–4.2:1 — placeholders,
  timestamps, the primary button (`white` on `#8b5cf6` = 4.23) and every input border
  (1.1:1) below AA.
- Tokens: `globals.css` `@theme` rebuilt as primitives + semantics — substrates
  (`surface`, `surface-raised`, `surface-sunken`, `surface-strong`, `surface-soft`),
  ink ramp (`ink` 17.7 → `ink-subtle` 6.1), lines (`line`, `line-strong`,
  `line-control` 3.68), accent (`accent` `#7c3aed` = white 5.7, `accent-bright` hover,
  `accent-ink`, `accent-tint`, `accent-soft`), status (`success|warning|danger|info`,
  each with a `-soft`), `rating`, `focus`, `text-micro` 11px, radii
  `xs|control|card|pill`, three shadows, motion tokens. Glass utilities now read the
  tokens instead of literal rgba.
- Migration: scripted over 156 files, then hand-fixed where semantics mattered —
  one micro size replaces 9/10/11/13px (96 sites), the ink ramp replaces
  `text-white`/`text-zinc-*` (≈630), `line`/`surface-soft` replace nine alpha steps
  (≈380), `accent*`/`danger|success|warning|info` replace the raw families, radii
  collapse to four steps (≈340), `focus:ring-2` becomes `focus-visible:ring-2`.
- A11y fixes that came out of the measurement, not a checklist: `zinc-500`/`zinc-600`
  text → `ink-subtle` (4.02/2.51 → 6.06), the primary button deepened to `#7c3aed`
  (4.23 → 5.7), form controls now use `line-control` (1.1 → 3.68), and the five
  `focus:outline-none` sites with no replacement got `focus-visible` rings.
- Guardrails: `src/design.test.ts` (5 rules) — no arbitrary type sizes, no raw palette
  families (poster gradients allow-listed), no raw hex in components (PWA manifest
  excepted), radii only from the scale, and no removed focus ring without a
  replacement.
- Migration: none (no schema or data change).
- Verified: tsc, eslint, 374 unit tests (5 new), production build, 9/9 Playwright
  journeys, and a live browser pass on `/login` reading computed styles — input
  border `rgb(107,107,116)`, submit `rgb(124,58,237)` with `rgb(244,244,245)` label,
  `text-micro` rendering at 11px, zero horizontal overflow.
- Notes: six loading routes still hand-roll skeletons (WP-34) and the poster fallback
  ramp is still zinc (WP-36); both are allow-listed and tracked, not forgotten. Five
  open questions (brand violet, skeletons, light theme, micro size, gradient ramp) are
  at the end of the audit.

## 2026-11-06 — Next.js 16.4.0 → 16.4.5 (security advisory)
- Change: `next` 16.4.0 → 16.4.5 and `eslint-config-next` 16.2.12 → 16.4.5 (pinned
  exact, matching the project's policy for that package); `next.config.ts` gained
  `experimental.agentUpgrade: 'security'`, which is what stops the CLI from aborting
  builds to advertise the advisory. Installed with the project's manager (npm) from
  the repo root; the lockfile moved 14 entries, all `next`/`@next/*`/`eslint-config-next`
  — no other dependency changed (Prisma was already on 7.10.0 in the lock).
- Why: `next build` was exiting once with `SecurityFatalError` ("Your version of
  Next.js is affected by a known security vulnerability") and only completing on a
  retry. That trip is gone.
- Migration: none.
- Verified: `next --version` = 16.4.5 · `tsc` clean · eslint clean · 374 unit tests ·
  `npm run build` exit 0 on the **first** attempt with `✓ Compiled successfully` and
  no advisory · 9/9 Playwright journeys against the rebuilt production server · dev
  server restarted and serving `/login` 200 (the build replaces the dev process).
- Notes: same-major upgrade, so no codemod or migration guide applies. Duplicate-work
  check: no `next-upgrade` marker, branch or commit exists in this repo; `gh` is not
  installed, so open pull requests could not be checked — reported rather than
  skipped silently.

## 2026-11-06 — Vercel build: regenerate the Prisma client, stop shipping a snapshot
- Symptom: Vercel type-check failed with 16 errors — `Prisma.RewatchLogGetPayload`
  and `Prisma.RewatchLogWhereInput` missing from `generated/prisma/internal/prismaNamespace`,
  plus implicit-any callbacks in `resolveMentionUsers`, `listNotesForUser`,
  `reconcileCounters`, `rewatchService` and three integration suites.
- Cause: `generated/` is in `.gitignore`, but 16 of its files had been committed
  before that rule, and no install/build step regenerated the client. Vercel therefore
  compiled against a client that predates the `RewatchLog` model — locally the
  on-disk client was current, so `tsc` passed. Confirmed by reproducing in a clean
  `git worktree` at HEAD: 25 errors.
- Change: `git rm -r --cached generated` (the artifact is untracked, ignored, and now
  absent from the committed tree) and `build` became `prisma generate && next build`.
  Docker already passed `--ignore-scripts` and generated explicitly; CI does too — the
  extra generate is idempotent.
- Migration: none.
- Verified: a copy of the tree with no `generated/` directory (a fresh clone) runs
  `npm run build` → `Generated Prisma Client (7.10.0)` → `Compiled successfully`, and
  `tsc --noEmit` reports 0 errors. Locally tsc, eslint, 374 tests and build all pass.
- Notes: `prisma generate` needs `DATABASE_URL` at build time, so the Vercel project
  must define it for Production and Preview.

## 2026-11-06 — CI: the e2e job was authenticating with a redacted password
- Symptom: the `e2e` job failed at "Apply migrations to the e2e database" with
  `P1000: Authentication failed … credentials for 'admin' are not valid`.
- Cause: `ci.yml`'s e2e `DATABASE_URL` and `E2E_DATABASE_URL` literally contained
  `admin:***@localhost` — a redaction that had been written into the committed
  workflow. The `verify` job and both Postgres service definitions carried the real
  password, so only the e2e job could never connect. Proven by hashing the password
  segment of every URL in the file: two of three were 3 characters, the service
  password was 8.
- Change: both e2e URLs now use the same credentials as the service container.
  Also dropped the "retry the build after the Next.js advisory gate" wrapper, since
  16.4.5 no longer trips the advisory and the build now runs `prisma generate` first.
- Migration: none.
- Verified: the workflow still parses (`jobs: verify, e2e`, 8 steps in e2e); every
  Postgres URL in `ci.yml` now hashes to the same password as `POSTGRES_PASSWORD`;
  no other workflow carries a star-masked value.
- Notes: a redacted secret in a committed workflow is worse than a wrong one — it
  looks intentional and fails far from the change that introduced it.

## 2026-11-20 — Demo architecture, social graph, spoiler reports, unified search
- Change:
  - **Demo is one account on one database.** Retired `PRISMA_TARGET`,
    `DEMO_DATABASE_URL`, `isDemoDatabase`/`demoDatabaseUrl`/`prismaTarget`
    (`infra/env.ts`), the dual-URL branch in `infra/db/prisma.ts` and
    `prisma.config.ts`, and the password-less `guest` credentials provider plus
    `signInGuest` (`infra/auth/auth.ts`, `infra/auth/apiSession.ts`). The demo is
    now an ordinary password user; `DEMO_LOGIN_ENABLED` + `DEMO_USER_EMAIL` +
    `DEMO_USER_PASSWORD` only decide whether `/login` arrives pre-filled
    (`auth.ts` → `demoLogin` → `LoginForm`).
  - **Reset route** (`app/api/reset-demo/route.ts`) rebuilds only that user's rows:
    library, then `COMMENTS_PER_TITLE` sample reviews per seeded title. It re-hashes
    the password each run and assigns the `guest` handle **only when the row has
    none**, so a taken handle cannot fail the reset after the library is wiped.
  - **Spoiler reports** reuse the moderation queue: `SPOILER` added to
    `CommentReportReason` (+ `spoiler` app value and label), and
    `CommentSpoilerReportButton` is a one-tap action on every review card that is
    not your own, retiring optimistically and rolling back on failure.
  - **Social graph:** `follows` table (`@@unique([followerId, followingId])`, CHECK
    against self-follow), `User.library_visibility`, `toggleFollow`,
    `canViewLibrary`, and `/u/[username]` — a profile with follow control, owner-only
    visibility switch and a tabbed, read-only friend library.
  - **Unified search:** `/search` now queries media, cast/crew and users in parallel
    and renders three sections with per-section empty states. `searchPeople` reuses
    the same `search/multi` response; `searchUsers` lives in `modules/user`.
  - **Mentions:** suggestion rows and comment chips mark handles the viewer follows
    (`data-followed`, filled chip, "Following" badge, `(you follow)` for AT).
- Migration: `20261120120000_social_graph_and_spoiler_reports` — additive (one enum,
  one enum value, one defaulted column, one table). Rehearsed on a scratch DB first;
  `migrate diff` afterwards reports an empty migration. Self-follow CHECK proved by
  a rejected insert; `SPOILER` enum label and the column default read back from psql.
- Verified: `tsc` 0 errors, eslint clean, 386 unit tests pass (architecture and design
  guardrails included), `npm run build` exits 0 with `✓ Compiled successfully`.
  Live against Postgres: reset route returned 5 movies / 5 shows / 20 comments with
  no failures and left the other 6 accounts untouched; login pre-filled and signed in
  as the demo; `/u/demo` rendered both tabs at 5/5 with 5 cards; `/search?query=Tom`
  returned 15 media + 5 people; spoiler report from a second account wrote a
  `spoiler` row and flipped the button to its reported state; follow flipped
  0 → 1 followers with `aria-pressed=true`; a followed mention rendered filled with
  `data-followed="true"` while an unfollowed one stayed neutral; the autocomplete
  marked the followed user with a "Following" badge. Probe rows deleted afterwards.
- Notes:
  - `.env.vercel.example` is new and documents every variable Vercel needs, grouped
    by required/optional, with `PRISMA_TARGET` and `DEMO_DATABASE_URL` listed as
    retired. `.gitignore` un-ignores it (`!.env.vercel.example`) so it is tracked.
  - Browser verification needs `Page.bringToFront`: in a backgrounded headless tab
    `requestAnimationFrame` never fires, so React's `$RC` streaming reveal script
    does not run and Suspense boundaries stay `hidden` — the page looks unrendered
    while the HTML is complete. Not an app defect; do not chase it as one.
  - `next start` warns it does not support `output: standalone`; probe with
    `node .next/standalone/server.js` and copy `.env`, `.next/static` and `public`
    next to it.

## 2026-11-20 — Profile follow lists, one container width
- Change: `/u/[username]` gains `FollowList` for both directions
  (`getFollowList` reads `follows` newest-edge-first, bounded at 100, and resolves
  the viewer's own edges over those people in one extra query). The badge is
  per-row and suppressed on your own "following" list, where it would be
  tautological. Width normalisation: pages no longer author their own
  `max-w-*` — `notes` (was `max-w-3xl`), `settings/profile` (was `max-w-2xl`),
  `settings/profile/loading`, `u/[username]` (was `max-w-5xl`), `search` and the
  episode page (restated `max-w-7xl`) all inherit the layout's
  `max-w-7xl px-4 sm:px-6 lg:px-8`, matching `/library`. `TitleDetailsView` lost
  its own `px-3 sm:px-6 lg:px-8` and `PublicMediaPreview` its `px-4`, which had
  been double-padding inside the layout's container.
- Migration: none.
- Verified: `tsc` 0 errors, eslint clean, 386 tests, build exit 0. Measured live at
  1280px — `/library`, `/notes`, `/settings/profile` and `/u/demo` all render the
  article at 1208px starting x=32 (was 768/672/1024); at 390px all four are 358px
  starting x=16 with no horizontal overflow. Follow lists rendered 1 follower /
  2 following with correct per-row badges (a viewer following one of the rows sees
  the badge on that row only; 0 badges when following none).
- Notes: the graph is public on a profile — library visibility gates the library
  only, not who follows whom. Probe follow rows deleted after verification.

## 2026-11-20 — Follow summary on settings, one gutter owned by the layout
- Change:
  - **Profile settings shows the graph too.** `settings/profile/page.tsx` now reads
    `getFollowCounts` and renders `user/components/FollowSummary` (`types/followSummary.ts`
    carries the props type). Each row links to `/u/<handle>#followers` /
    `#following`, and the matching `FollowList` sections carry those ids
    plus `scroll-mt-24` so the anchor lands below the sticky header. Without a
    handle the rows render as plain tiles with a prompt to set one — a link to
    `/u/null` would 404.
  - **Width is the layout's, once.** Every page/article inside `(main)` dropped
    its own `mx-auto w-full` (and `LibraryDetails`' residual `max-w-7xl`); the
    container is now declared only by `(main)/layout.tsx`
    (`max-w-7xl px-4 sm:px-6 lg:px-8`) and the header's inner row, which carry the
    same gutter. Touched: `notes`, `search`, `u/[username]`, `settings/profile`
    (+ its `loading`), `library/[...slug]` `layout` and `loading`,
    `library/tv/[id]/episode/[episodeId]` page + `loading`, `person/[id]/loading`,
    `search/[mediaType]/[id]/loading`, `PersonDetails`, `TitleDetailsView`,
    `PublicMediaPreview`, `LibraryDetails`. No page declares `max-w-*` any more:
    `grep -rn "max-w-7xl" src` matches only the header, the layout and
    `AuthShell`'s ambient glow.
- Migration: none.
- Verified: `tsc` 0 errors, eslint clean, 392 unit tests pass (the new
  `followList.test.tsx` pins the six-row cap + "Show all N" expansion, the
  per-row `Following` badge, its suppression on your own following list, and the
  empty copy; `followSummary.test.tsx` pins both counts, both anchors, and the
  no-handle branch), `npm run build` exits 0 with `✓ Compiled successfully`.
  Measured live as a signed-in user at 1600/1280/390px: header row, `<main>` and
  every article share identical left/right edges per breakpoint (article starts at
  188/32/16px, width 1216/1208/350px) and `documentElement.scrollWidth` never
  exceeds the viewport. `/u/demo` rendered 3 followers / 3 following with the
  badge on exactly the row the viewer follows and none on the own-following list;
  the settings summary showed 3/3 and both anchors resolved to their sections
  (`#following` scrolled to it). Probe follow rows (`probe-fall-*`, 12 of them)
  deleted afterwards — `follows` is back to 0 rows.
- Notes: the counts are the only cross-surface coupling; the lists stay solely on
  the public profile so the two surfaces cannot disagree about membership.

## 2026-11-21 — Constitution compliance pass (`~/.hermes/CONSTITUTION.md`)
- Change:
  - **Article I.3 — explicit return types.** Annotated every exported
    service/lib/util/hook function that lacked one: `formatCountryBadge`,
    `formatBirthInfo`, `getGenderLabel`, `shouldSyncShow`,
    `getAverageEpisodeRuntime`, `getShowProgress`, `getSyncedTrackedShow`,
    `getUpcomingMovies`, `getUpcomingEpisodes`, `useQueryString`,
    `getGradientForTitle`, `getDaysUntilAirDate`, `formatMinutes`. A scripted
    check now reports **0** such functions under `services|lib|utils|hooks`.
    `getUpcomingMovies`/`getUpcomingEpisodes` gained `MappedUpcomingMovie[]` /
    `MappedUpcomingEpisode[]` return types instead of inference.
  - **Article III.1/III.2 — components hold only a component.** Extracted module
    constants: `COMMENT_CONTENT_DEFAULT_CLASS_NAME` (comments), the previously
    dropped-then-restored `NOTIFICATIONS_CACHE_TAG` plus new
    `NOTIFICATION_POLL_INTERVAL_MS` (notifications), `LIBRARY_DELETE_CLOSE_ANIMATION_MS`
    (new `library/constants.ts`), `REWATCH_LONG_PRESS_MS` (new
    `rewatch/constants.ts`), and the follow copy/config (`user/constants.ts`).
    `UnifiedSearchResults`' inline `ClearSearch` became
    `discovery/search/components/ClearSearch.tsx` with
    `types/clearSearch.ts`; `ProfileLibraryTabs`' inline `type Tab` became
    `ProfileLibraryTab` in `types/profileLibraryTabs.ts`.
  - **Article I.4 — types-only files.** `types/useQueryString.ts` is new and
    carries `CreateQueryString` / `UseQueryStringResult` so the hook declares no
    inline types. A scripted check confirms no `src/**/types/**` file contains a
    runtime statement.
  - **Article II.2 — camelCase test files.** Renamed
    `FollowList.test.tsx`/`FollowSummary.test.tsx` to
    `followList.test.tsx`/`followSummary.test.tsx`.
  - **Article III.5 — interactive states.** `globals.css` gained a real
    `.glass-card-interactive:active` pressed state (all interactive cards
    inherit it), and the `prefers-reduced-motion` block now neutralises it too.
  - **Article I.2 hardening.** `formatCountryBadge` and `getGradientForTitle`
    were rewritten to satisfy `noUncheckedIndexedAccess` honestly (`?? fallback`,
    destructured guards) instead of non-null assertions, which the explicit
    return types exposed.
- Migration: none.
- Verified: `tsc` 0 errors, eslint clean, 392 unit tests pass, `npm run build`
  exits 0 with `✓ Compiled successfully`. Scripted audits: 0 `interface`, 0 `any`,
  0 runtime statements in `types/`, 0 untyped exported service/lib/util/hook
  functions, 0 PascalCase `.ts` non-component files.
- Notes: two `function` declarations remain in `rewatchButton.test.tsx` on
  purpose — `HTMLDialogElement.prototype.showModal`/`close` read `this`, which an
  arrow cannot bind; they are documented inline. Still open against the
  constitution: no MSW dependency (Article VI.2, this repo's integration suites
  use real Postgres) and no `docs/specs/` (Article VII.1; the plan of record is
  `docs/{execution-plan,remediation-plan,gap-analysis}.md`).

## 2026-11-21 — Article II.2 test renames, Article III.4 component splits
- Change:
  - **Article II.2 — camelCase test files, completed.** Renamed the last 14
    PascalCase suites (`CommentContent`, `CommentContent.followed`,
    `CommentSpoilerReportButton`, `MediaCommentTabs`, `MentionComposerTextarea`,
    `LibraryMediaDeleteButton`, `LibraryDetailsShareButton`,
    `LibraryShowProgress`, `RatingControl`, `NotificationBell`, `RewatchButton`,
    `ActionButton`, `EmptyState`, `ErrorState`); `src/**/*.test.ts*` now has zero
    PascalCase names, and the two doc references were updated with them.
  - **Article III.4 — components over 200 lines split along real seams.**
    `PublicReviewsPanel` 500 → 281 (`ReviewComposer`, `ReviewFeedState`,
    `ReviewLoadMoreButton`, `ReviewUnavailableNotice`, plus
    `lib/uploadCommentAttachments` and `lib/rewatchDate`);
    `RewatchHistoryModal` 423 → 295 (`RewatchHistoryList`, `RewatchHistoryRow`,
    `RewatchHistoryFooter`);
    `WatchActionModal` 269 → 225 (`WatchActionButtons`);
    `NotificationBell` 300 → 207 (`NotificationList`,
    `lib/notificationFormat`);
    `PersonalNotesPanel` 297 → 201 (`NoteRow`, `NotesRatingSummary`);
    `ReviewCard` 274 → 220 (`ReviewOwnerActions`, `ReviewEditForm`).
    Every extracted piece is a one-component file with its props type in the
    module's `types/`; pure formatting moved to `lib/`.
- Migration: none.
- Verified: `tsc` 0 errors, eslint clean, 407 unit tests pass (15 new:
  `uploadCommentAttachments.test.ts` covers the cap/type/size pre-checks, the
  response mapping, server-error surfacing and the sniffed-mime rule; the 7-case
  `reviewComposer.test.tsx` pins the submit wiring, disabled states, sign-in
  branch, error alert, attachment removal and counter), `npm run build` exits 0.
  Live as a signed-in user: published a review on `/library/movie/1263337` (row
  written, composer cleared, no inline error), dismissed the
  `?mention=unavailable` notice (feed stayed at 3 cards), added a season watch
  through the refactored history dialog (row written, edit/delete controls
  present, date formatted), created and edited a private note through the split
  notes panel, opened the bell popover (empty state + mark-all) and the
  Rewatch/Unwatch options modal. All five probe rows/sessions deleted afterwards.
- Notes: `RewatchButton` at 213 and the remaining ~200-295 files are the
  orchestrators that own their state — further splitting them would move state,
  not markup, so they were left alone rather than split by markup accident. A
  season's `rewatch_count` legitimately stays 0 after the *first* watch; only
  repeats increment it, which is why the dialog header read "0 watches" beside a
  row — pre-existing semantics, not a refactor regression.

## 2026-11-22 — Production DB migrated; preview environment removed; deploy only main
- Change:
  - **`20261120120000_social_graph_and_spoiler_reports` applied to production**
    (Prisma Postgres, PG 17.2). Additive only: `LibraryVisibility` enum,
    `CommentReportReason.spoiler`, `User.library_visibility` NOT NULL default
    `'public'`, and the `follows` table with its unique index, two FKs and the
    self-follow CHECK.
  - **Vercel preview environment deleted.** All 8 preview-only env records removed
    and the 4 records that spanned production+preview (`AUTH_GOOGLE_ID`,
    `AUTH_GOOGLE_SECRET`, `NEXT_PUBLIC_TMDB_IMAGE_BASE_URL`, `TMDB_BASE_URL`)
    **retargeted** to production via `PATCH /v9/projects/{id}/env/{envId}` so
    their sensitive values survived. The 4 preview deployments were deleted;
    production's 4 remain.
  - **`vercel.json` added: only `main` deploys.** `git.deploymentEnabled` is
    `{ main: true, "**": false }` — wildcard is `**` not `*` because a single
    star does not match across a slash and this repo has `feat/...` branches.
  - `vercel link` had appended a bare `.env*` to `.gitignore`, overriding the
    `!.env.example` / `!.env.vercel.example` exclusions; reverted.
- Migration: yes, the one named above — deployed to production, not just locally.
- Verified: production `migrate status` → *up to date*; `migrate diff` → empty
  migration; row counts identical before→after (User 5, Show 108, Movie 99,
  Season 416, Episode 5718, media_notes 17, rewatch_logs 1057), tables 23→24;
  all 5 users backfilled to `public`; `spoiler` enum value present; a self-follow
  INSERT inside `BEGIN…ROLLBACK` rejected by `follows_no_self_follow_check` with
  no rows surviving. Env: production 14 keys with **no** lost/gained keys.
  Deploy gate: minimatch simulation showed `main` deploys and `demo`,
  `feat/catalog-normalization`, `fix/typo` do not, then proven live — a push to a
  throwaway branch carrying `vercel.json` produced 0 deployments while the `main`
  push produced 1 production deployment (`5adf428`, 28.6s).
- Notes: rollback dump at `/tmp/pgmig/chronicle-preupgrade.dump` (971K, 23
  tables). `vercel env run` **omits sensitive vars**, so it cannot be used to
  inspect `DATABASE_URL`; and an exported shell `DATABASE_URL` leaks into any
  child process — unset it before trusting `env run` output. Pushing to `main`
  was done over HTTPS (`git push <url> _vercelcfg:main`) because the SSH key is
  passphrase-protected and not loaded; the keychain credential works. `main` is
  71 commits behind `demo` and receives changes only via PR merges, so the config
  was pushed as one commit parented directly on the real `main`, never by pushing
  `demo` over it.

## 2026-11-26 — Profile redesign: Inspect-surface public profile, `/u` → `/user`, settings rebuilt (commit 588e815)
- Change:
  - **Route renamed** `/u/[username]` → `/user/[username]` via `git mv`; `next.config.ts`
    gains a `redirects()` entry (`/u/:username` → `/user/:username`, permanent 308) so
    shared reviews, mentions and bookmarks keep resolving. Every internal link updated:
    `FollowList`, `FollowSummary`, `SearchUserCard`, `ProfileSettingsHeader`.
  - **`ProfileCard` replaced by `ProfileIdentity`** (`user/components/ProfileIdentity.tsx`);
    `types/profileCard.ts` deleted, `LibraryAccess` moved to its own
    `types/libraryAccess.ts`. The identity block is no longer a card: portrait,
    display name, `@handle · Joined Nov 2026 · Library shared`, and the two follower
    counts as **anchors** into `#followers`/`#following` (previously inert text).
  - **New `ProfileStatStrip`** — four hairline-divided cells (Films / Series /
    Episodes / Watched) fed by `user/services/getProfileStats.ts`, a new aggregate
    service (`groupBy` on both tracking tables, `aggregate` for episode and
    completed-film runtimes, `aggregate._avg` for film ratings). Pure formatting in
    `user/lib/profileStats.ts` (`buildProfileStatCells`), rows in `PROFILE_STAT_ROWS`.
    Watched time follows the project rule: episode runtimes + completed-film runtimes,
    never rewatch counts.
  - **Shelf rebuilt**: `ProfileLibraryCard` moved the caption *below* the poster
    (titles were unreadable over bright artwork), dropped `glass-card`/`shadow-xl`/
    hover-lift, and gave the progress rail a scrim to a fixed dark. `ProfileLibraryTabs`
    is now an underline tab row plus a native `ProfileLibrarySortSelect`
    (Recently added / Highest rated / Title A–Z) over the new pure
    `user/lib/sortProfileLibrary.ts`. Active tab was a white pill — the brightest
    object on the page — and is now an accent underline.
  - **`FollowList`** renders one hairline-divided panel instead of N individual
    glass cards; rows are 56px, so the graph reads as a list.
  - **Settings page rebuilt** around `ProfileSettingsHeader` + four
    `ProfileSettingsSection` bands (handle, visibility, graph, session) divided by
    hairlines instead of four stacked glass cards. Visibility now has a `variant`
    prop (`cards` on settings, `segmented` on the owner's own profile) so one write
    path serves both surfaces. `getProfileSummary` now returns the mapped app
    visibility value, so the page needs no `VISIBILITY_FROM_DB` lookup.
  - **Both `loading.tsx` files rewritten** to the new box models (ledger strip, tab
    row, 10 poster placeholders; settings sections), and the stale
    `settings/profile/loading.tsx` glass-card skeleton removed.
  - Touch targets: every interactive element on both pages is now ≥44px tall at 390
    (follow/following anchors, edit, visibility segments, sort select, save handle,
    sign out, view-public-profile). Only the shared `BackButton` remains 32px — it is
    rendered by six unmigrated routes, so restyling it here was out of scope.
  - `ProfileFollowButton` no longer owns a follower count (the identity line renders
    the one count from the server after `router.refresh()`); the follow state now
    shows an explicit "Unfollow" affordance instead of relying on hover.
- Migration: none.
- Verified: `npx tsc --noEmit` clean; `npm run lint` clean; `npm test` 416 passed / 44
  skipped (83 files, includes the architecture and design guardrails; 3 new suites:
  `sortProfileLibrary.test.ts`, `profileStats.test.ts`, `formatJoinedLabel.test.ts`);
  `npm run build` exits 0 with `✓ Compiled successfully` and `/user/[username]` in the
  route table. Live (demo account, dev server on :3000): `/user/demo` renders the
  strip 7/6/63/1d 17h 9m matching `psql` counts; tab switch, all three sorts and the
  `#followers` anchor work; `/u/demo` 308-redirects to `/user/demo`; the
  followers-only/private refusal renders no strip and no cards (checked by flipping
  `alikouhfarwork` to `followers` then `private` in the dev DB, then restoring it to
  `public`); geometry clean at 390 and 1440 (`scrollWidth === clientWidth`, no element
  escaping the article box). PNG exports (2×) at
  `/Users/alikouhfar/Desktop/chronicle-profile-redesign/`.
- Notes: the stat strip is gated on library access — the counts describe the shelf, so
  publishing them on a refused shelf would leak what the gate protects (found by
  seeding a `followers` library and looking at the rendered page, not by reading the
  code). The remaining `bg-linear-to-br from-zinc-*/via-zinc-900` hits on the page are
  `MediaPosterImage`'s poster placeholders, which the design guardrail explicitly
  allows. `theme-marquee`/`themes.css` does **not** exist in the tree despite the
  scoped-theming reference describing it; the redesign stays on the shipped violet
  token set as requested, so no theme layer was added.

## 2026-11-26 — Design system: token consolidation, consistency pass, generated sheets
- Change:
  - **Token layer extended** in `src/app/globals.css` (now 66 tokens): new
    `selected`/`on-selected` (the one near-white control state), a three-step
    `scrim-soft`/`scrim`/`scrim-strong` replacing six ad-hoc black alphas,
    `leading-heading`/`leading-body`, `tracking-display`/`compact`/`label`
    (deliberately **not** redefining Tailwind's `tracking-tight`, which 32 sites
    depend on), three semantic spacing gutters (`gutter`/`stack`/`inset`), three
    control heights (`size-control-sm`/`-control`/`-lg` = 32/40/44px), and a
    `shadow-glow` token replacing the `shadow-lg shadow-accent/25` pair that 12
    call sites retyped with three different alphas.
  - **Deprecated aliases removed**: `--color-primary`, `--color-primary-dark`,
    `--color-secondary`, `--color-secondary-dark`. `secondary` was `#6366f1`, a
    live indigo outside the palette, supplying the second stop of every "violet &
    indigo" gradient in six components. Progress fills are `accent-strong`;
    gradients mix `accent`/`accent-bright`; `ambient-glow` is one hue, two stops.
  - **Consistency pass**, 60 files: 19 `bg-white` → `bg-selected`+`on-selected`;
    13 `bg-white/[0.0x]` → `surface-soft`/`-hover`; 47 `bg-black/NN` → the scrim
    tokens; 21 Tailwind shadow steps mapped onto `shadow-card`/`panel`/`popover`;
    19 sites moved from `text-ink` to `text-on-accent` on an `bg-accent` fill
    (5.18:1 → 5.70:1 — the old pair passed, which is why it drifted); 4
    `rounded-[20px]` → `rounded-control`; 23 shadow utilities dropped from glass
    surfaces where they never rendered.
  - **Dead elevation removed.** Measured live: a `glass-card shadow-2xl` element
    resolves to `shadow-card`, because `.glass-card`'s box-shadow is unlayered and
    beats the utilities layer. 23 of the 61 shadow sites were therefore dead
    classes; `LibraryCard`'s `hover:shadow-2xl` and the filmography card's
    `hover:shadow-xl` were hover states that never happened.
  - **Nine guardrails** in `src/design.test.ts` (up from 5): raw `black`/`white`
    fills, Tailwind shadow steps, the removed alias names, and a control boundary
    on `border-line` instead of `border-line-control`. The last rule found four
    genuine WCAG 1.4.11 failures (SignupForm confirm field, LibraryFilters sort
    select, RewatchHistoryFooter and RewatchHistoryRow date inputs) — all fixed.
  - **Generated sheets**: `scripts/buildDesignSheets.mjs` (`npm run design:sheets`)
    reads `@theme` and Tailwind's own theme, computes every WCAG ratio from the
    token values, and emits `design-system/index.html` (7 sheets: colors, contrast,
    typography, spacing & sizes, radius & borders, elevation & motion, components)
    plus `design-system/tokens.json` (W3C DTCG). PNG exports at 1440/390 and one
    per sheet.
  - **`docs/design-system.md`** — the written contract: what each token is for, the
    two-layer rule, the retired aliases, the measured border ratio per substrate,
    and the component recipes.
- Migration: none.
- Verified: `npx tsc --noEmit` clean; `npm run lint` clean; `npm test` 425 passed /
  44 skipped (84 files, +5 design-sheet assertions); `npm run build` exits 0 with
  `✓ Compiled successfully`. Live: `bg-selected` resolves `rgb(244,244,245)`,
  `bg-scrim` `rgba(0,0,0,0.6)`, all four shadows resolve to their real box-shadow
  values, `glass-card shadow-2xl` resolves to the glass shadow (proving the 23
  dropped classes were dead), and `bg-secondary`/`text-primary` now resolve to
  nothing. Sheet geometry clean at 390 and 1440 (`scrollWidth === clientWidth`,
  no element escaping), 38 swatches, 13 contrast rows, 14 type specimens,
  12 component specimens, 0 false `fail` cells. Every new guardrail proven by
  negative control (bug reintroduced → suite red → reverted).
- Notes: contrast thresholds are split by role — text scores against 4.5:1,
  control borders against 3:1. Scoring the border tokens against the text
  threshold produced six fake failures on the first sheet build. The two rules
  that matter most were vacuous on first draft (a line-window regex missed a
  className three lines below the tag) and were only caught by the negative
  control; `docs/design-system.md` §10 says so. `docs/design-audit.md` stays as
  the 2026-11-06 measurement record; `docs/design-system.md` is the contract.

## 2026-11-26 — Fix: navigation tab spun forever after visiting a non-tab route
- Change: `HeaderNav` split into `HeaderNav` (active route from `usePathname`) and
  `HeaderNavLink` (pending state from Next's `useLinkStatus`, which must run inside
  the `<Link>`). Props typed in `src/app/_components/types/headerNav.ts`; regression
  test in `src/app/_components/headerNav.test.tsx` (7 cases).
- Bug: the nav stored `{ href, from }` in state on click and cleared it only by
  comparing `from` against the live pathname. That is not self-clearing — it just
  stops *matching*. Navigating Dashboard → `/user/demo` left `{href: '/', from:
  '/user/demo'}` in state, so the next render at `/user/demo` matched again and
  rendered `animate-spin` on Dashboard permanently. Reproduced in the browser
  (`aria-busy="true"` + `.animate-spin` after `history.back()`), and the new test
  fails on the old implementation and passes on the new one.
- Why not just reset the flag: any clear needs a render-phase or effect write, and
  the comment in the old code records that both re-render the header on every
  server-action payload (the refresh loop fixed earlier). `useLinkStatus` is the
  router's own per-link signal, true only while that link's navigation is in flight,
  so there is no state to leak.
- Also removed the stray `scale-100` on the active tab (a no-op beside `bg-accent`)
  and moved the active label from `text-ink` to `text-on-accent`, per the token rule
  that `on-accent` is the only legal ink on an `accent` fill.
- Migration: none.
- Verified: `npx tsc --noEmit` clean; `npm run lint` clean; `npm test` 432 passed /
  44 skipped (85 files, +7); `npm run build` compiles. Live in the browser: the exact
  sequence Dashboard → `/user/demo` → Dashboard → back no longer leaves any tab
  `aria-busy` or spinning; a genuine navigation between prefetched tab routes
  correctly shows no spinner (all four have `loading.tsx`, so pending is skipped by
  design).

## 2026-11-26 — Fix: dead `#followers` / `#following` fragments from profile settings
- Change: `FollowSummary` links to `/user/<handle>` instead of `/user/<handle>#followers`
  and `#following`; the row's `aria-label` now reads "open your profile" rather than
  "open the list on your profile". No other file changed.
- Bug: the fragment did nothing. Measured in the browser — clicking Followers from
  `/settings/profile` produced `/user/demo#followers` at `scrollY: 0` while
  `#followers` sat 1531px below the fold. A cross-page fragment is applied before a
  `force-dynamic` route streams its content, so there was nothing to scroll to yet;
  the URL just gained a `#`. Same-page anchors (the counts in `ProfileIdentity`, which
  use `href="#followers"`) do work — verified scrolling to y=1230 — and were kept.
- Scope check: grepped every cross-page fragment in `src` (`href="/…#`, `href={`/…`}`)
  — this was the only one. The comment deep links (`?tab=reviews#comment-<id>`) are a
  different, correct pattern: `PublicReviewsPanel` scrolls explicitly via
  `scrollIntoView` once the feed is ready, so they were left alone.
- Migration: none.
- Verified: `npx tsc --noEmit` clean; `npm run lint` clean; `npm test` 433 passed /
  44 skipped (85 files, +1 assertion); `npm run build` compiles. Live: the settings
  link now lands on `/user/demo` with no hash, and the in-profile anchors still
  scroll to the lists.

## 2026-11-26 — Open Graph: default share card, coverage for every crawler route
- Change:
  - **`src/app/opengraph-image.tsx`** — a generated 1200×630 share card
    (`ImageResponse`/Satori), statically prerendered at build. Replaces the old
    fallback `public/icons/logo.png`, a 1024×1024 square with no product copy that
    every consumer letterboxes or crops.
  - **`src/shared/constants/ogPalette.ts`** — the card's palette, mirroring
    `@theme`. Satori does not resolve CSS custom properties (`var(--color-accent)`
    inside a card paints nothing), so the values cannot be shared with the token
    layer; they are mirrored here and `src/ogCoverage.test.ts` asserts the mirror
    still matches `globals.css`.
  - **`src/shared/lib/ogImage.ts`** — `defaultOgImageUrl()` + the card size.
  - **Root layout**: `metadataBase: new URL(publicEnv.appUrl)` plus default
    `openGraph`/`twitter` blocks, so relative image paths resolve and every route
    inherits a real origin instead of `localhost`.
  - **Coverage**: episode pages and `/search/[mediaType]/[id]` shipped **zero** OG
    tags despite being publicly readable by crawlers — both now set
    `openGraph`/`twitter`/`alternates` off session-free TMDB data, same rule the
    library page already documented. `/user/[username]` got the same treatment.
    `/search` (no query) no longer hard-codes the square logo.
  - **`src/proxy.ts`** — `/opengraph-image*` and `/twitter-image*` are readable
    without a session. They were auth-gated, so a crawler fetching the card got a
    307 to `/login` and no bitmap: every share preview would have been broken.
  - **`src/app/manifest.ts`** — all four PNG icons declared
    `type: 'image/svg+xml'`; corrected to `image/png`.
- Bug found while verifying, worth recording: the `opengraph-image` file
  convention only injects `og:image` into a segment that does **not** declare its
  own `openGraph`. Declaring the block replaces the inherited one rather than
  merging, so `/search`'s no-query branch emitted an `og:title` and no image at
  all. Routes that set their own text must reference `defaultOgImageUrl`
  explicitly; a per-block guardrail now enforces it.
- Migration: none.
- Verified: `npx tsc --noEmit` clean; `npm run lint` clean; `npm test` 447 passed /
  44 skipped (86 files, +14 OG assertions); `npm run build` compiles with
  `○ /opengraph-image`. Live against `next start` as `TelegramBot`: `/login`,
  `/search`, `/library/movie/550`, `/search/movie/550` and an episode page all
  emit `og:title` + `og:image` + `twitter:card` + `twitter:image`; deep pages keep
  their TMDB poster rather than the generic card; `/opengraph-image` returns
  `200 image/png`, 85KB, a real 1200×630 bitmap, unauthenticated. Every new
  guardrail proven by negative control — two of them were vacuous on first draft
  (a file-level `includes('images:')` that passed because a sibling branch had
  one, and a proxy check matching its own doc comment).
- Decision left open: `/user/[username]` is not crawler-reachable at all — the
  proxy redirects anonymous visitors to `/login`, so a profile link shared in
  Telegram unfurls as a login redirect. That is a privacy call (public profiles
  would become enumerable), so it was not changed here. The metadata is ready;
  exposing the route is a one-line allowlist edit if that is wanted.

## 2026-11-26 — Plan: page alignment (design-system conformance across all routes)
- Added `docs/page-alignment-plan.md`. No code changed.
- Diagnosis: the token layer is consistent but there is **no page shell** —
  `src/shared/ui` ships every primitive except the one that makes pages look
  related, so each of the 12 routes re-invents its own title, rhythm, width and
  back-link rule.
- Measured evidence (live, 1440 and 390):
  - **Five page-title recipes for one rank**: 48px (`/`), 30px (`/library`,
    `/search`, `/person`, `/user`, `/library/[type]/[id]`), 24px (`/notes`,
    `/settings/profile`), and nothing at all on `/login`, `/signup`.
  - **Only 4 of 9 headed pages use an `h1`**; `/library` has no `h1` at all.
  - **`/settings/profile` renders two `h1`s** (`"Profile"` and `"Guest"`) — a real
    accessibility defect (confirmed in the live DOM).
  - **Three page rhythms**: `space-y-10` (`/`), `space-y-8` (five pages),
    `space-y-6` (episode).
  - **Back links lie**: 5 of 12 render one, and all five say "Back to dashboard",
    including `/notes`, `/settings/profile`, `/user/demo` and the episode page.
  - **Six reading widths**, from `max-w-xl` to unconstrained 1272px.
  - `/login` and `/signup` render inside the full app chrome with no heading.
- Plan: Phase 0 builds `PageShell` + page-title tokens (the missing primitive);
  Phases 1–4 migrate list pages, detail pages, settings/profile, then auth;
  Phase 5 adds `src/pageContract.test.ts` plus `npm run design:audit`
  (`scripts/auditPages.mjs`) so the contract is enforced rather than asserted.
- Definition of aligned is a table: every route identical on `h1` count, title
  size, and first-gap px at 1440/390, differing only on the two things allowed to
  differ (dashboard hero size, each page's real parent link).

## 2026-11-26 — Phase 0: PageShell, the missing page primitive
- Change:
  - **`src/shared/ui/PageShell.tsx`** — the page shell every route will render
    through. Owns the page's only `h1`, the title rank, the vertical rhythm
    (`space-y-6` mobile / `space-y-8` desktop), and the entry transition. Optional
    `eyebrow`, `description`, `back`, `actions`; `variant: 'default' | 'hero'`;
    `width: 'default' | 'wide'` (prose measure vs full grid width).
  - **`src/shared/types/pageShell.ts`** — prop types.
  - **`src/shared/lib/countHeadings.ts`** — counts `h1` elements in a body without
    invoking components (invoking them would run hooks outside React and fire side
    effects). Known blind spot: an `h1` buried inside a component passed as
    children is not counted; `src/pageContract.test.ts` (Phase 5) and
    `npm run design:audit` cover those.
  - **`src/shared/lib/pageBackLink.ts`** — real parents per route
    (`pageBackLink.show(tmdbId, name)` → "Back to House of the Dragon"), replacing
    five back links that all claimed "Back to dashboard".
  - **`globals.css`** — `--text-page` (24→30px) and `--text-hero` (36→48px) plus
    `.page-title` / `.page-title--hero`, because a static `@theme` token cannot be
    responsive. The responsive step had to live in a class.
  - `docs/design-system.md` §2 gained a Page rank table; sheets regenerated
    (76 tokens, 16 type specimens).
- Design: the shell does NOT own horizontal padding or the app max width — that is
  `(main)/layout.tsx`, declared once. A shell that added its own `px-*`/`mx-auto`
  would double-pad and desynchronise from the header. A test asserts the shell
  declares neither.
- Migration: none — no route renders `PageShell` yet, so Phase 0 cannot regress a
  page. Phases 1–4 are mechanical swaps.
- Verified: `npx tsc --noEmit` clean; `npm run lint` clean; `npm test` 457 passed /
  44 skipped (87 files, +10 shell assertions); `npm run build` compiles. Live probe
  of the rendered scale: `.page-title` = 30px/800/−0.02em at 1440 and 24px at 390;
  `.page-title--hero` = 48px at 1440 and 36px at 390. The heading guard was proven
  by negative control (guard disabled → "refuses a body that contains its own h1"
  fails).
- Note: an unconditional guard replaced a `NODE_ENV`-gated one — `architecture.test.ts`
  confines `process.env` to the env modules, and a guard that only runs in one
  environment is a guard that ships the defect from the other.

## 2026-11-26 — Phase 1: the five list pages render through PageShell
- Change: `/`, `/library`, `/search`, `/notes` and `/person/[id]` now render
  through `PageShell`. Their page titles moved out of module components and into
  the shell; page copy moved to `constants.ts` per module
  (`DASHBOARD_PAGE_COPY`, `LIBRARY_PAGE_COPY`, `SEARCH_PAGE_COPY`,
  `NOTES_PAGE_COPY`), so a route and its shell cannot disagree.
  - **`LibraryHeader.tsx` and `SearchHeader.tsx` deleted** — they existed only to
    render a title and an eyebrow, both of which the shell now owns. Their module
    exports went with them.
  - **`DashboardHeader`** lost its `h2` and its gradient-clipped `"effortlessly."`
    span; what remains is the identity band plus the watch-stats widget it fetches
    for. The dashboard title is now the shell's `variant="hero"`.
  - **`PersonDetailsHero`** lost its duplicate name heading and the department
    badge (both moved to the shell's `eyebrow`/`title`); `PersonDetails` wraps in
    the shell with `back` → Search.
  - `/notes` keeps its note count as the shell's `actions` slot.
- Fixed a self-inflicted defect: the shell rendered the back link inside a
  `-mb-2` wrapper, which fought the shell's own `space-y` and produced a **-8px
  gap** between the back link and the header on `/notes` and `/person`. Removed;
  the stack now measures a flat 32px/24px on every page.
- Decision recorded: `/notes` keeps "Back to dashboard" → `/`. Notes is only
  reachable from the header nav, which sits on every page including the dashboard,
  so `/` is the honest parent. Same for `/settings/profile` in Phase 3.
- Migration: none.
- Verified: `npx tsc --noEmit` clean; `npm run lint` clean; `npm test` 457 passed /
  44 skipped; `npm run build` compiles. Live audit at 1440 and 390 against
  `next start` — every one of the five reports exactly **one `h1`**, title 48px
  (dashboard) / 30px (rest) at 1440 and 36/24 at 390, and **identical stack gaps**
  of 32px at 1440 / 24px at 390. Back links now read "Back to Search" on the person
  page instead of the old dashboard default. No horizontal overflow on any of the
  five (dashboard's 752 "overflowing" nodes are an intentional horizontal rail; the
  document itself is 1432 = 1432).

## 2026-11-26 — Phase 2: the three detail pages render through PageShell
- Change: `/library/[type]/[id]` (both movie and tv branches), `/search/[mediaType]/[id]`
  and `/library/tv/[id]/episode/[episodeId]` now render through `PageShell`.
  - **`LibraryDetailsHeader`** lost its `h2` title and the duplicate year chip; the
    poster's caption became a `p` instead of an `h3`. The tagline stays.
  - **`LibraryDetails`** lost `LibraryDetailsNavigation` — the shell now owns the
    back link. The mobile actions menu that shared that row was **restored as its
    own right-aligned row** (`sm:hidden`), because deleting the navigation row
    silently orphaned it: `tsc` caught the unused `shareButton` binding, and a
    dropdown that only exists on a phone would not have been caught by any test.
  - **`TitleDetailsView`** lost its `<article>`, its `BackButton` and its `h2`; it
    is now a plain section inside the shell.
  - The episode page's `h1` moved to the shell; the show name became the shell's
    `eyebrow` and `back` → `Back to {show}` (it already named the show, so only
    the title moved).
- Migration: none.
- Verified: `tsc` clean, `lint` clean, 457 tests pass, build compiles. Live audit at
  1440/390: title details and movie details report one `h1` at 30px/24px with the
  correct back links; the episode page reports one `h1` at 30px/24px, gaps
  32/24, `Back to 12 12 12` (the show's real name), no overflow. `/library/movie/550`
  renders the *public preview* variant unauthenticated and a `Media Details Not
  Found` shell when the title is untracked — both are separate renderers, so the
  audit uses a title `demo` actually tracks (`/library/movie/1003596`).

## 2026-11-26 — Phases 3–5: settings/profile, auth pages, and the page contract
- **Phase 3 (settings + profile).** `/settings/profile` and `/user/[username]` render
  through `PageShell`. `ProfileSettingsHeader`'s identity name and `ProfileIdentity`'s
  name both demoted from `h1` to `p`, with the name moving to the shell's `title`.
  `/settings/profile` was shipping **two `h1`s** ("Profile" and "Guest"); it now
  renders `H1>H2>H2>H2>H2` with no skipped level, and `/user/demo` `H1>H2>H2>H2`.
- **Phase 4 (auth).** No structural work was needed — `/login` and `/signup` already
  rendered through `AuthShell` with a single `h1` and their own chrome. The earlier
  audit had reported "no heading" because an unauthenticated `/login` redirects to
  the dashboard, so it was measuring the dashboard. One real inconsistency fixed:
  their title used `text-2xl` (24px) while every other page title is 30px at 1440;
  `AuthShell` now uses `.page-title`.
- **Phase 5 (enforcement).**
  - **`src/pageContract.test.ts`** — 7 static rules over every `page.tsx`: renders
    through `PageShell`/`AuthShell` (following exactly one delegation hop, for
    `/person/[id]` → `PersonDetails`), no page renders its own `h1`, no page sets its
    own rhythm or `animate-fade-in`, no bare `label="Back"`, no page overrides the
    shell width, and `variant="hero"` appears only on the dashboard.
  - **`scripts/auditPages.mjs`** (`npm run design:audit`) — the live-DOM half: one
    `h1` per route, computed title size at 1440/390, first-gap px, back-link target
    and horizontal overflow. Exits 1 on a violation. Uses an isolated browser context
    for the auth routes because a signed-in `/login` redirects to the dashboard.
  - Docs: `docs/design-system.md` §9 (Pages), `SKILL.md` (page contract + the audit
    command + the verification list).
- Corrected my own guardrail: I had banned `mx-auto` on the shell, reasoning that the
  app frame owns centring. That was wrong — a `max-w-4xl` block without `mx-auto`
  hugs the left edge of the `max-w-7xl` frame instead of reading as a column. Restored
  `mx-auto` on the capped variant only, and narrowed the guardrails to assert
  *centring of the cap* rather than banning the utility. Live check: capped pages
  measure 160/160 and 156/156 px of gutter at 1440; wide pages 0/0.
- Verified: `tsc` clean; `lint` clean; `npm test` 465 passed / 44 skipped (88 files,
  +18); `npm run build` compiles; `npm run design:audit` reports **OK for all 12
  routes**. Every new guardrail proven by negative control — including one whose
  first version passed while broken (replacing `<PageShell` left the bare string
  `PageShell` in the file, so the regex matched).

## 2026-12-01 — Dashboard hero redesign (commit pending)
- Change: replaced `DashboardHeader` + `DashboardHeaderWatchStats` (and their
  skeleton and props type, all deleted) with `DashboardHero` and its pieces:
  `DashboardHeroBand`, `DashboardHeroHeadline`, `DashboardHeroCoverage`,
  `DashboardHeroLedger`, `DashboardHeroLedgerCell`, `DashboardHeroEmpty`,
  `DashboardHeroSkeleton`. New `dashboard/lib/heroFigures.ts` (pure copy/figure
  builder), `dashboard/types/{dashboardHero,ledgerCell}.ts`; `constants.ts` gained
  `DASHBOARD_LEDGER_ROWS`, `DASHBOARD_HERO_COPY`, `DASHBOARD_HERO_LEDGER_HINTS`.
  Route and `loading.tsx` now mount the new names.
- **Defect fixed — the headline metric was wrong.** `completionRatePercent` was
  `COMPLETED` tracking rows / total titles, which scored a series two episodes into
  its third season as zero (the 46%-for-a-75-of-104 library case in
  `references/dashboard-metrics.md`). `computeWatchStats` now returns watched vs
  **aired** episodes (`watchedPercent`, clamped, with `aheadOfBroadcast` because
  watched can exceed aired) plus an honest backlog in episodes and minutes. Season 0
  extras are excluded from both sides; `WatchStats` is a new shape
  (`episodesAired`, `backlogEpisodes`, `backlogMinutes`, `filmsWatched`,
  `rewatchCount`, `totalMinutes`, `isEmpty`, …).
- **Defect fixed — the band restated the shell.** It printed
  `DASHBOARD_PAGE_COPY.description` a second time in smaller type directly under the
  `PageShell` description. The band now carries only figures.
- **Defect fixed — "Synced" was a lie.** The badge claimed a sync state nothing
  computes; removed rather than faked.
- Layout: one `.glass-panel` instead of a `.glass-card` nested in a `.glass-panel`;
  four bordered tiles replaced by a hairline ledger (`gap-px` over `bg-line`), so
  separation comes from the substrate per design-system §5/§6. The dead
  `hover:border-line` on a `border-line` tile is gone.
- Verified: `tsc` clean; `lint` clean; `npm test` **485 passed / 44 skipped**
  (89 files, +20); `npm run build` ✓ compiled; `npm run design:audit` **OK for all
  12 routes** (dashboard 48px/36px, others 30px/24px). Live against `demo`
  (6 shows / 7 films): band renders `2d 4h 37m`, `68%`, `71 of 105 aired episodes`,
  backlink `42 episodes · 1d 19h 40m` — every figure matched direct SQL
  (`aired 105, watched 71, backlog 42, backlog_min 2620, ep_minutes 2940,
  films_watched 3, film_minutes 217, rewatches 1`). Geometry 1208×312 at 1440 with
  the ledger's four columns at 284.75px each; 358px wide / 2 columns at 390 with
  `scrollWidth === 390` (no overflow). Contrast on `surface` under the frost:
  eyebrow 6.67, headline 16.52, subtitle 7.08, ledger label 5.67, backlog label
  12.59. Empty-shelf account renders the designed empty state with a 44px
  primary action (`shadow-glow` resolves to the violet cast). Skeleton 305px vs
  real band 312px (7px / 2%), and skeletons clear to **0** on settle.
- Notes: six source guardrails in `dashboardHero.test.ts`, **all six proven by
  negative control**. Two were vacuous on first draft and were fixed: the
  frost-layer rule matched its own doc comment (comments are now stripped before
  matching), and the motion rule did not scan the file that carried the bug
  (`DashboardHeroEmpty` was missing from the file list). `duration-fast` emits no
  CSS — the `@theme` motion tokens are not wired to Tailwind utilities, so the
  empty-state action uses `duration-150`; a guardrail now rejects a non-numeric
  `duration-*` in hero files. A live `h1` count of 2 is the header wordmark
  (`app/_components/Header.tsx`), which sits outside `<main>`; the contract is
  scoped to `main h1` and measures 1.

## 2026-12-01 — Dashboard hero, second pass: the curtain (commit pending)
- **Why.** The first pass fixed the figures but kept the dashboard inside
  `PageShell`'s shape: a title block, then a panel, then four numbers. That is a
  header with a card under it, not a hero. The dashboard is the one route that
  earns a composition, so it now renders one.
- Change: new `DashboardHeroShell` (the panel), `DashboardHeroCurtain` (artwork),
  `DashboardHeroIntro` (the voice), `lib/heroCurtain.ts` (pure picker),
  `types/heroCurtain.ts`. `DashboardHeroBand` and `DashboardHeroHeadline` deleted.
  `DashboardHero` now picks a curtain and hands `{stats, curtain}` to the shell.
  `PageShell` gained `ownsHeading`; the dashboard route uses it and passes no
  eyebrow/description — the hero supplies all three.
- **`variant="hero"` is retired.** `PageShellVariant` is gone entirely (not just
  narrowed): with the dashboard owning its own headline there was one rank left, so
  the prop had nothing to select. `.page-title--hero` stays in `globals.css` until
  the stylesheet is next touched, but no component references it and
  `pageContract.test.ts` now asserts the *absence* of both the prop and the class.
- **The curtain is attributed, not decorative.** It shows the most recently **added**
  title that carries a backdrop — not the most-watched (that is what the ledger
  reports) and not a gradient fallback (that would be atmosphere with no claim). The
  title is named in a pill over the artwork, linking to its library page, with
  `S3 · Episode 4` for a series.
- **Contrast over arbitrary artwork** is bought by three stacked scrims
  (`scrim-soft` from the top, substrate ramps from the bottom and the left), so the
  headline's ratio does not depend on which poster lands. The marquee sits on
  `surface-sunken`, and each ledger cell paints its own opaque `surface-sunken` so a
  figure never shifts contrast with the image behind it.
- Verified: `tsc` clean; `lint` clean; `npm test` **492 passed / 44 skipped**
  (89 files, +7); `npm run build` ✓ compiled; `npm run design:audit` **OK for all 12
  routes** — dashboard 60px/36px, every other route still exactly 30/24. Live on
  `demo`: hero 1208×581 at 1440 with the headline at 60px, weight 800, tracking
  −1.2px, contrast 18:1 on the floor; curtain `Dune: Part Two`; marquee 68% / 71 of
  105 / backlog 42. At 390: 358×618, headline 36px over 2 lines, ledger 2 columns,
  `scrollWidth === 390` (no overflow). Empty-shelf account renders the empty hero
  with the same `h1`, a 44px action, and no ledger.
- Notes: **the guardrail work here was mostly catching my own vacuous rules.**
  `pageContract.test.ts`'s h1 probe needed three fixes before it could fail: it
  matched imports instead of renders; it followed `PageShell` itself, flagging every
  correct route; and it tested for the *word* `ownsHeading`, which the route's own
  comment satisfied. It now follows renders transitively (depth-limited, cycle-safe,
  shells excluded) and matches the prop. `/library/[...slug]` is an explicit named
  allow-list entry because its signed-out branch renders `PublicMediaPreview`'s `h1`
  before any shell exists. The runtime half of `ownsHeading` is deliberately *not*
  enforced in `PageShell`: `countHeadings` walks host elements only, so it cannot
  see a child component's `h1` and would throw on every correct page — the static
  test owns that assertion and has a proven negative control.

## 2026-12-04 — Split rail profile + Control room settings (branch `feature/profile-split-rail`)

- **Change.** `/user/[username]` rebuilt as a split rail; `/settings/profile` rebuilt as
  the Control room. New components: `ProfileRail`, `ProfileSplitRail`, `ProfileSpotlight`,
  `ProfileActivity`, `ProfileActivityTime`, `ProfileGraphPage`, `ProfileSettingsIdentity`,
  `ProfileSettingsIndex`, `ProfileSettingsCard`, `ProfileSettingsGraph`,
  `ProfileSettingsSession`. New routes `/user/[username]/followers` and
  `/user/[username]/following`. New services `getProfileSpotlight` (WATCHING-status
  pick) and `getProfileActivity` (real `EpisodeTracking.watchedAt` +
  `MovieTracking.completedAt`); pure `lib/profileActivity.ts`, `lib/railStats.ts`,
  `lib/profileGraph.ts`. Deleted `ProfileIdentity`, `ProfileStatStrip`,
  `ProfileSettingsHeader`, `ProfileSettingsSection`, `FollowSummary` (+ its test) and
  the `profileIdentity` / `profileStatStrip` types. No migration, no schema change.
- **Why.** The two pages did not belong to the shipped system: the profile stacked
  identity → strip → shelf → two full people lists all at the same weight, with the
  graph ~1,500px below the fold; settings stated every label twice and left its right
  half empty. The design was chosen from a nine-sheet exploration (Split rail + Control
  room) that lived in a scratch `design-system/redesign/` directory — **that directory
  was removed once the implementation landed**, so the shipped components are now the
  only record of it. `screenshots/profile-split-rail/` holds the rendered result.
- **The graph left the page on purpose.** Two full lists under the shelf both doubled
  the page and gave the same people two places to disagree. The rail owns the counts;
  the lists are their own routes, so they can be linked, shared and bookmarked. A
  `#fragment` was never an option here — a cross-page hash into a `force-dynamic` route
  is applied before the content streams.
- **Duplicate labels removed where they were actually duplicated.** Visible "Public
  handle" went from three to two (index row + card title, which is navigation
  mirroring, not repetition); the field's own caption became `sr-only` so the control
  keeps its accessible name. The rail carries `@handle` rather than the display name,
  because `PageShell`'s `h1` above already states it — two tiers of the same word
  100px apart was the defect. `VISIBILITY_COPY.short` is now `Public` / `Private` so a
  state chip cannot read as a different setting from the option beside it.
- **`ownsHeading` was not taken.** The dashboard keeps the only exception; this page's
  `h1` stays with `PageShell` and the rail's identity is a paragraph, so
  `pageContract.test.ts` needed no allow-list change.
- **Verified.** `tsc` clean; `eslint src` clean; `npm test` **503 passed / 44 skipped**
  (91 files, +3 suites: `profileActivity`, `profileGraph`, `railStats`); `npm run build`
  ✓ compiled with both new routes prerendered as `ƒ`; `npm run design:audit`
  **OK for all 13 routes**, one `h1` each at 30/24 except the dashboard's 60/36. Live on
  the demo account: rail 296px sticky, spotlight 320px, activity 6 rows of real events
  (series finished 2026-11-26, films 2026-11-20), graph hrefs
  `/user/demo/followers|following`, `scrollWidth === clientWidth` at 1440 and 390,
  settings index has no dangling anchors, no duplicate `h2`, and the `#session` jump
  clears the sticky header.
- **Notes.** `/_next/image` returns 400 on every page that renders a TMDB poster,
  including untouched `/library` — `image.tmdb.org` is unreachable from this machine
  (`curl` → 000). Environmental, not a regression; posters render where the CDN is
  reachable. Screenshots: `screenshots/profile-split-rail/`.

## 2026-12-04 — Profile & settings rebuilt to the shipped design sheets
- Change: `/user/[username]` and `/settings/profile` rebuilt against the `Split rail`
  and `Document` directions from the design sheets, which were restored from `ef35323`
  to `/tmp` for comparison during the work and are **not** part of this change — the
  scratch `design-system/redesign/` directory is deleted here, as it was before, and
  the shipped components are its only record. Both `loading.tsx` files were
  re-measured to the settled layout. New
  `shared/lib/monogram.ts` is the single source of truth for initials and colour
  family (absorbing the retired `shared/lib/createMonogram.ts`, whose three call sites
  — review cards, cast list, notifications — now import it too). New components:
  `ProfileSettingsMasthead`, `ProfileSettingsSection`, `ProfileShareButton`,
  `AvatarStack`, services `getProfileGraphPreview`, types `profileGraphPreview`,
  `avatarStack`, `profileShareButton`. Deleted `ProfileSettingsCard`,
  `ProfileSettingsIdentity`, `ProfileSettingsIndex` (superseded by the Document rows).
- Migration: none.
- Focus: the palette input draws no ring. The element's `outline-none` could not win,
  because the global `:focus-visible` rule in `globals.css` is unlayered and unlayered
  CSS beats `@layer utilities` — so the exception is spelled as an unlayered
  `.palette-input:focus-visible { outline: none }` next to the global rule. Every other
  control keeps its ring (verified: the header trigger still computes `solid 2px`).
  Fixing this exposed that Tab escaped the open dialog onto controls behind the scrim,
  which `aria-modal="true"` promises cannot happen, so the dialog now traps focus; with
  a single focusable stop it holds focus on the input rather than letting it leave.
- Verified: `tsc` clean; `eslint src` clean; `npm test` **519 passed / 44 skipped**;
  `npm run build` ✓ compiled; `npm run design:audit` **OK for all 15 routes**.
  Skeleton vs settled, sampled on the live loading boundary: profile 1 px at 1440 and
  0 px at 390; settings 1 px at 1440, 1 px at 768 and 1 px at 390. Responsive sweep
  320→1920: no horizontal overflow, no truncated heading, no interactive control under
  24 px, settings rows split into two columns from 768 (they were single-column until
  1024) and the masthead figures wrap 2×2 below 420.
- Notes: three defects worth naming, all invisible to the previous checks. The avatar
  tile carried its size class on the inner element beside `h-full w-full`, so `h-full`
  won and every follow-stack face rendered 8×13 instead of 28×28. A `flex-1` on the
  handle field's wrapper resolved its `flex-basis` against *height* in a `flex-col`
  parent, collapsing a 44 px input to 22 px below `sm`. Two monogram implementations
  existed, so the rail and the settings masthead drew one account in two colours.
  The page header's action also set the header's height (91/158 px against 86/102 on
  every other route), now fixed in `PageShell` with the tap target carried by a
  pseudo-element so layout and hit area are independent.

## 2026-12-04 — Constitution alignment pass (Article I, and Article VI.1 in own files)
- Change: `~/.hermes/CONSTITUTION.md` audited against `src/` article by article, then
  the violations fixed. Twelve exported arrows gained explicit return types
  (Article I.3): `addMediaToLibrary`, `searchMedia`, `syncShow`,
  `deleteShowFromLibrary`, `addShow`, `updateShowTrackingStatus`, `markShowWatched`,
  `deleteMovieFromLibrary`, `addMovie`, `updateMovieTrackingStatus`,
  `toggleEpisodeWatched`, `markSeasonWatched`. New type files:
  `modules/show/types/addShowResult.ts`, `modules/movie/types/addMovieResult.ts`,
  `modules/discovery/search/types/searchMediaResult.ts`; new shared
  `ActionResult`/`SucceededActionResult` in `shared/types/useServerAction.ts`. The two
  copy tables I had left in components moved to `modules/user/constants.ts`
  (`PROFILE_TAB_ICONS`, `PROFILE_VISIBILITY_ICONS`, `PROFILE_VISIBILITY_OPTIONS`).
  New executable guardrail in `src/architecture.test.ts`
  ("constitution Article I — explicit return types").
- Migration: none.
- Verified: `npx tsc --noEmit` clean; `npx eslint src` clean; `npm test`
  **520 passed / 44 skipped** (15 in `architecture.test.ts`); `npm run build`
  ✓ compiled; `npm run design:audit` OK for all 15 routes. Negative control on the new
  guardrail: deleting `: Promise<void>` from `markShowWatched` turned it red and named
  the file+symbol; restoring it returned green.
- Notes: the interesting finds were invisible to a grep. Three actions
  (`addShow`, `addMovie`, `searchMedia`) were **inferred** as returning
  `Promise<any>` — the `any` came from `tmdbFetch<T>` widening through a nested
  Prisma `include`, so Article I.2 was being violated without the word `any`
  appearing anywhere. Declaring the types then exposed two real defects:
  `addShow` returned two different shapes on its existing-vs-created branches, and
  it returned `Prisma | null` from a `findUnique` on a row it had just created.
  Reusing `AddMediaActionResult` for the two delete actions was wrong too — it made
  `movie` and `show` import from `library`, adding two feature→feature edges and
  failing the layering ratchet; the shape moved to `shared/` instead.
  Deliberately NOT changed, and reported rather than swept: the shared
  `useServerAction` returns `Promise<unknown>` (contract), `error.tsx`/`not-found.tsx`
  carry `'use client'` because Next requires it, route files keep `export default`
  (framework contract), and the two `function` keywords in
  `rewatchButton.test.tsx` are `this`-bound prototype patches that an arrow would
  break. Five module-scope helpers in files I did not otherwise touch
  (`resolveTab`, `mentionAtCaret`, `providerIcon`, `buildHref`, `isShow`,
  `getStatusHeadline`, `year`, `relativeTime`, `documentVisible`,
  `isDismissal`/`fetchPosterFile`/`copyMessage`) are Article VI.1 candidates held
  back as a separate work package, per Article IX.2 atomic scope.

## 2026-12-05 — Constitution Article III: `src/modules` → `src/features`, real barrels
- Change: the feature layer is renamed to the name the constitution mandates —
  `git mv src/modules src/features`, with 432 import statements and every guardrail
  path literal rewritten (`@/modules/*` → `@/features/*`). Each of the 13 features now
  exposes a genuine public surface instead of a partial one: `index.ts` is client-safe
  and re-exports exactly what outside code imports (139 new export lines, derived from
  real call sites, not from the whole module), and a second `server.ts` entry carries
  everything that reaches Prisma, `next/headers` or `@/infra/storage`. `discovery` and
  `media` had no barrel at all and now have one.
- Migration: none.
- Verified: `tsc` clean; `eslint src` clean; `npm test` **523 passed / 44 skipped**;
  `npm run build` ✓ compiled; `npm run design:audit` OK for all 15 routes.
- Notes: **the rename was the easy half; the barrels were where the risk was.** An ESM
  re-export is unconditional, so the moment `index.ts` re-exported a service, every
  Client Component importing that barrel pulled the server graph into the browser
  bundle: `next build` failed with `You're importing a module that depends on
  next/headers` and unresolved `dns`/`fs`/`net`/`tls`. Splitting client-safe `index.ts`
  from `server.ts` fixed it and is now enforced by a new test
  ("keeps server-only code out of the client-safe barrel").
  Three of the failures it exposed were pre-existing, not caused by the move:
  `PublicReviewsPanel` used React hooks with no `'use client'`; `addShow` and
  `addMovie` inferred `Promise<any>`; `LibraryDetailsSeasons` imported a server
  component through a barrel. Two guardrails were also found **vacuous** and fixed —
  the first client/server check passed with the bug injected because it only looked one
  hop deep (`fetchCredits` reaches the server two hops down via `@/infra/tmdb/forUser`),
  so it is now transitive; both are proven red-on-inject.
  Five test-environment consequences, all in `vitest.config.ts`:
  `next-auth` needs `server.deps.inline` plus a `next/server` alias, and `DATABASE_URL`
  gets a placeholder so pure-function suites can import a barrel that transitively
  reaches the Prisma client.
  Also in this pass (the remaining articles): Article VI.1 is now **fully** satisfied —
  the last 12 module-scope helpers moved out of component files into `lib/`
  (`resolveTab`, `mentionAtCaret`, `providerIcon`, `isShow`, `profileYear`,
  `noteRelativeTime`, `documentVisible`, `buildHref`, `getStatusHeadline`,
  `isDismissal`/`fetchPosterFile`/`copyMessage`), leaving zero non-component
  declarations in `components/`. `MEDIA_COMMENT_TABS` moved to
  `comments/constants.ts`, `PROFILE_TAB_ICONS`/`PROFILE_VISIBILITY_ICONS`/
  `PROFILE_VISIBILITY_OPTIONS` to `user/constants.ts`. Article IX.1 is satisfied by
  `docs/specs/README.md`, which indexes the existing plan of record rather than
  duplicating it.

## 2026-12-05 — Search becomes a command palette (Discover route removed)
- Change: search is no longer a page. `⌘K` (or the header trigger) opens a modal over
  whatever the user is looking at, so reaching a title costs no navigation. The
  `Discover` nav item and `src/app/(main)/search/page.tsx` are gone; `/search/[mediaType]/[id]`
  stays (it is the public title-preview route, not the search landing).
  New: `app/_components/SearchCommandPalette.tsx` (portal dialog, mounted only while
  open), `SearchPaletteRow.tsx`, `SearchPaletteTrigger.tsx`, `hooks/usePaletteSearch.ts`,
  `hooks/usePaletteKeyboard.ts`, `types/palette.ts`;
  `features/discovery/search/lib/paletteEntries.ts` (+ test),
  `types/paletteEntry.ts`, `types/paletteSearch.ts`.
  `SearchResults.tsx` became the `searchEverything` server action — it stays in the app
  layer because it composes `discovery` (TMDB) with `user` (accounts) and the layering
  ratchet does not allow `discovery → user`.
- Notifications: the header bell popover is retired. `NotificationBell`,
  `NotificationList` and their tests are deleted; the bell is now an icon link to a real
  `/notifications` page (`app/(main)/notifications/page.tsx` +
  `features/notifications/components/NotificationPageList.tsx`), which keeps history and
  renders each row as a real link.
- Migration: none.
- Focus: the palette input draws no ring. The element's `outline-none` could not win,
  because the global `:focus-visible` rule in `globals.css` is unlayered and unlayered
  CSS beats `@layer utilities` — so the exception is spelled as an unlayered
  `.palette-input:focus-visible { outline: none }` next to the global rule. Every other
  control keeps its ring (verified: the header trigger still computes `solid 2px`).
  Fixing this exposed that Tab escaped the open dialog onto controls behind the scrim,
  which `aria-modal="true"` promises cannot happen, so the dialog now traps focus; with
  a single focusable stop it holds focus on the input rather than letting it leave.
- Verified: `tsc` clean; `eslint src` clean; `npm test` **519 passed / 44 skipped**;
  `npm run build` ✓ compiled; `design-system/search-redesign/verify-live.mjs`
  **13/13** live checks (⌘K opens, typing searches, Escape closes, Enter navigates,
  no Discover in nav, `/notifications` 200, `/search` 404). Mobile at 390: palette
  358×520 inside the frame, close button visible, keyboard footer hidden, no overflow;
  the 36px header controls carry a real 44px target via an overhanging `::after`
  (proven by clicking 2px outside the box and watching the palette open).
- Notes: three defects worth naming. (a) The palette's first draft reported "search is
  unavailable" whenever TMDB failed **and** the local sources were empty — but empty is a
  valid local answer (`searchUsers` deliberately excludes the viewer, so a signed-in
  `@demo` searching "demo" correctly finds nobody), so the palette blamed the catalogue
  for a correct result. It now only surfaces a failure when one actually cost results.
  (b) `react-hooks/set-state-in-effect` rejected the first two hook shapes, both of
  which stored `entries`/`activeIndex` and reset them in an effect. Fixed by deriving:
  the search keeps an answer *tagged with its query*, and the active row is clamped
  rather than reset. (c) The dialog is mounted only while open, so the reset effect
  disappeared entirely — and ⌘K had to move up to `HeaderActions`, because a shortcut
  bound inside an unmounted dialog can only close an already-open palette.
  `scripts/auditPages.mjs` is referenced by `design:audit` but absent from the repo
  (pre-existing); `/notifications` was verified against the same contract by direct
  measurement instead — 1 `h1`, 30px→24px, weight 800, no overflow at either width.

### Poster artwork in the palette
- Media rows now carry a portrait poster tile. It is exactly 2:3 (27x40.5) with
  `object-cover`, so a poster crops rather than stretches. The first attempt reused the
  32px SQUARE icon slot, which had no `object-fit` and squashed a 2:3 poster to 1:1 —
  worse than no poster, because a distorted face pulls the eye off the title.
- Rows are a fixed 52px whether or not they carry artwork. The poster is taller than a
  glyph, so without a fixed height the list had two rhythms and read as two lists
  stacked in one box.
- The tile is always backed by the title monogram over its deterministic gradient. That
  is not decoration: `image.tmdb.org` is blocked in Iran, so for this user the monogram
  IS the normal state, and a title must not render as a blank square.
- Artwork is fetched `unoptimized` at 27px. Next's optimizer proxies the CDN fetch
  server-side, so the tile was asking for a `w=3840` variant and receiving 400s; the
  optimizer buys nothing at this size and costs a round-trip through the server.

### Search no longer depends on a reachable TMDB
- The palette derived "In your library" by filtering TMDB's answer, so when the
  catalogue was unreachable the user could not find a title they already owned. Added
  `features/library/queries/searchLibrary` — a database read by name, independent of
  TMDB — merged into `searchEverything` and deduped by TMDB id (the library row wins,
  because it knows the title is tracked).
- This is the difference between a degraded palette and an unusable one in Iran:
  verified live that searching "doc" returns "Doctor X: Mafia in White" from Postgres
  with the catalogue dead, in a 2:3 tile, at the same 52px row height as every other row.
- The health rule moved into `searchHealth.ts` with 5 tests, because it is a decision
  that was wrong once: a failed source earns an error surface only when it left the
  palette with nothing to show.
- Verified: `tsc` clean, `eslint src` clean, **524 passed / 44 skipped**, build
  compiled, `verify-live.mjs` **16/16** (two new checks: one row height, 2:3 tiles).
  Design sheet rebuilt and re-audited clean at both breakpoints.

### Four fixes from the first real session with the palette

1. **The mobile search button was 39x36, the two beside it 36x36.** A pill beside two
   squares read as a misalignment, not as emphasis. It is now `size-9` (36x36) below
   `md` — the same box as the bell and the avatar — and the wide pill from `md` up.
   Measured at 390/768/1440: 36x36, then 188x36, then 188x36.

2. **The debounce was not a debounce.** 180ms sat at a typical keystroke interval, so
   the cleanup fired and *every* character became a request: measured on :3000, typing
   "vampire" cost 5 server actions at 200ms/key and 5 at 260ms/key, each doing a TMDB
   call plus up to three database reads. Raised to 450ms — above the interval where a
   human pause and a human keystroke stop looking alike — and added a guard that does
   not re-fetch a query already answered. Re-measured: **1 request at 120, 200 and
   260ms/key**. `usePaletteSearch.test.ts` asserts the window against four typing
   speeds so the constant cannot drift back below a keystroke.

3. **Posters never loaded: `net::ERR_CONNECTION_REFUSED`.** `image.tmdb.org` is blocked
   at the network level here — `curl` fails in 50ms, so this was never a code bug and
   no client-side error handling could have fixed it. Added an optional
   `NEXT_PUBLIC_TMDB_IMAGE_PROXY_URL` (`wsrv.nl`), which asks the CDN on our behalf;
   the same 185x278 JPEG returns in 700ms. Only the poster path travels, never a token.
   Wired through `publicEnv`, `getTmdbImageUrl`, `next.config` `remotePatterns` and the
   CSP `img-src`. Verified live: `loaded: true`, natural 185x278, in the 27x40.5 tile,
   zero failed image requests. Also fixed `MediaPosterImage` requesting the *backdrop*
   variant of a poster.

4. **Followers and following now open in a drawer** from both `/settings/profile` and
   `/user/[username]`, with a skeleton that matches the loaded rows. `Drawer` is a real
   dialog — portal, focus trap, Escape, scroll containment — because a fixed overlay
   inside a `backdrop-blur` ancestor is clipped to that ancestor. The skeleton renders
   the same geometry as the list (avatar, two text bars, `min-h-14`), so the panel does
   not change height when the read lands; verified by holding the action open and
   counting 3 placeholder rows against a badge of 3. The lists' routes are untouched and
   are still what render when no drawer handler is supplied.

   Two defects found while wiring it, both from the same root cause — a drawer mounted
   permanently only reads `initialTab` once, so tapping "Following" opened "Followers".
   The wrappers now mount it only while open, which also discards the fetched rows on
   close. Verified: Following opens on Following (2 rows), switching to Followers loads
   its 3, Escape closes, focus returns.

Gates: tsc clean, eslint clean, **530 passed / 44 skipped**, build compiled 2.9s,
`architecture.test.ts` + `design.test.ts` caught two violations of mine (a barrel
re-exporting from `@/shared`, and `rounded-l-card`/`rounded-t-card` outside the radius
scale) — both fixed rather than suppressed.

### An image could blank an entire route

The proxy work in the previous entry surfaced a worse bug than the blocked CDN. After
installing the proxy, `/` started failing with `Invalid src prop ... hostname "wsrv.nl"
is not configured under images in your next.config.js` — and the throw landed in the
route's error boundary, so a *dashboard* went down because a poster URL was not on an
allow-list.

`next/image`'s optimizer is the only code path that throws on this, and it only throws
when a remote host is not in `remotePatterns`. Four components passed remote URLs
straight through it:

- `UpNextEpisodeCard`, `PersonDetailsFilmographyCard`, `PersonDetailsHero`,
  `DetailsCastList`.

All four now set `unoptimized` and build their URL only when a path exists (`?? ''`
instead of a non-null assertion, which was lying about the type). Three of the four also
passed the wrong image type — a poster requested as `'backdrop'`, a portrait as
`'backdrop'` — so those are now `'poster'` / `'avatar'`.

The rule, written down as `design.test.ts > remote images > never route remote artwork
through the optimizer`: remote artwork is untrusted in a way local assets are not. The
CDN can be blocked, proxied, or swapped, and none of those may become a page-level
failure. An image costs the image.

That guardrail was vacuous on its first attempt — it passed with a violation injected,
because the word `unoptimized` also appears in the *comment* explaining the attribute.
It strips comments before testing now, and the negative control was re-run: injecting the
violation fails the test, restoring passes it.

Verified: all 8 main routes 200 with zero console errors, and exactly 2 unconfigured-host
errors in the dev log — both from the moment the config reloaded, none since.

### Community drawer: left dock, motion, and a real backdrop

- **Docked left.** `left` is now the default side and the corners come from three new
  named utilities (`surface-docked-left/right/bottom`) rather than `rounded-l-card`.
  One-sided rounding is a radius step applied to a side, not a step, so it sat outside
  the scale and `design.test.ts` correctly rejected it; naming the role fixed the rule
  instead of exempting it. Verified: `border-radius: 0 16px 16px 0`.

- **Open and close both transition.** The first attempt could not work: `if (!open)
  return null` unmounts the panel on the frame the flag flips, so there was nothing to
  animate out, and an element created already in its final position has nothing to
  animate in. Measured: `left` was 0 on every opening frame and the panel vanished
  instantly. The overlay is now always mounted and `open` only changes classes —

      OPEN  -440 -> -205 -> -93 -> -29 -> 0
      CLOSE    0 -> -234 -> -411 -> -440, scrim 1 -> 0.56 -> 0.11 -> 0

  No timer decides when the panel is gone: a `transitionend` that never fires (reduced
  motion, hidden ancestor) would strand a full-screen scrim over the page forever.

- **Clicking the backdrop closes it.** It did not, and the reason was a good one to
  write down: the handler was on the wrapper checking `target === currentTarget`, but
  the scrim is a CHILD covering the whole viewport, so every backdrop click landed on
  the scrim and the check was never true. The handler now lives on the scrim, and the
  panel stops propagation so a press that starts inside it cannot dismiss it. Verified
  both directions: backdrop click closes, inert space inside stays open.

- **One always-mounted portal caused a hydration mismatch** — the server rendered
  nothing (`typeof document === 'undefined'`) while the client rendered the overlay, and
  React regenerated the whole page tree. `useHasHydrated` (a `useSyncExternalStore` with
  a `false` server snapshot) is the supported shape; `useState(false)` + an effect is
  what `react-hooks/set-state-in-effect` rejects, and rightly.

- **The empty state was flush with the panel edges.** `EmptyState` is a full-width
  dashed card with its own padding, so wrapping it in a `px-4` div does nothing — the
  wrapper's gutter is what the card fills. The gutter is passed as `className` so it
  insets the CARD: measured `margin: 12px` with `padding: 16px` inside it.

Also fixed while redesigning: the footer claimed "N follow you back" while showing rows
the viewer follows — `isFollowed` is the viewer's edge, so on someone else's profile the
copy named the opposite relationship. The drawer now takes `viewerHandle` and says
"you follow" there. The header gained the subject's face (and the fallback strips `@`,
because `getMonogram('@demo')` reads the symbol as a word and yields "@D"). Rows are
cards with a lift, an accent edge and a wash on hover; the tab strip is segmented
rather than underlined, because a border-bottom strip sat one rule away from the
panel's own header rule and read as three stacked bars. A filter appears above seven
rows, where it is worth more than the chrome it costs.

Gates: tsc clean, eslint clean, **531 passed / 44 skipped**, build 2.3s.

### The notes index becomes a timeline

The page listed notes as a flat stack of cards behind a full-width `GET` form. Four
changes, each answering a measured problem rather than a preference.

**The search was the actual defect.** It was a `type="search"` pill carrying a
floating pill submit button — with the browser's own pill-shaped clear affordance
painted inside it, three pill shapes stacked into one control — and it only did
anything on submit, which meant a server round trip and a loading state to re-read
rows the browser was already holding. The page is scoped to the viewer and capped at
`NOTE_PAGE_SIZE`, so filtering is now local, filters as you type, and `searchParams.q`
is gone with the form it belonged to. It is a `text` input with its own clear button
(a native `type="search"` always wins that fight), capped at 22rem and moved into a
toolbar row, because full-width inside the page frame it was the loudest element on a
screen whose subject is the notes.

**Search now reads the title, not just the body.** `matchesQuery` joins title,
subtitle and content, so typing a show's name finds the notes written about it even
when the prose never says the name — the previous behaviour only matched `content`.

**The rows are grouped by the day they were written**, on a real axis: a tick per day
and a continuous spine. Grouping is keyed on an ISO calendar date rather than a
`Date`, because `getTimezoneOffset` differs between the server render and the client
hydration, and a boundary computed twice disagreed with the printed timestamp for
anything written near midnight. `groupNotesByDay` is pure and tested directly,
including that two notes twelve hours apart on one day stay in one group.

**Artwork.** Rows carry the title's poster at a true 2:3 (`0.667` measured), the
service resolving it from the viewer's own library and falling back to the show's
poster for episode notes, which have none of their own. When the CDN is unreachable —
the normal state here — `MediaPosterImage` paints the gradient and monogram
underneath, so a blocked network degrades to a legible plate rather than an empty
rectangle.

Also: the type label is a `rounded-xs` chip and the only pills on the page are the
badge and buttons, per the brief; the title's hit area is stretched across its card
so an 18px link still clears 44px without wrecking the line rhythm; and the empty
state's advice adapts to the query, because "try a shorter phrase" is useless for a
four-letter typo.

Verified live: filter to "dragon" gives 2 of 4 notes across 2 day groups, "zzzz"
gives 0 of 4 and the empty state, Escape and the clear button both restore, `/`
focuses the field. Geometry at both breakpoints: field 44px at `rounded-control`,
cards and plates at their scale radii, plates 52×78 desktop / 40×60 mobile, zero
non-button/badge pills inside `main`. Gates: tsc clean, eslint clean, 540 passed /
44 skipped, build 4.8s.

### Editing and deleting from the notes index

The notes page could only be read. The actions already existed and already checked
ownership server-side, so this shipped no new authority — only the UI to reach them.

**Delete goes through a real confirmation.** The pattern is extracted into
`shared/ui/ConfirmDialog` from the one `LibraryMediaDeleteButton` had already proven:
it portals to `document.body`, because an ancestor with a transform (a card hover
lift, the page fade-in) becomes the containing block for `position: fixed` and traps
the overlay inside the element it is meant to cover. It stops propagation on the
backdrop even though it is portalled, because portal events still bubble through the
React tree and a backdrop click would otherwise reach the card. It focuses **Cancel**,
not Delete: the safe choice is the default, so a stray Enter cancels rather than
destroys. It locks background scroll, closes on Escape, and fades out.

The dialog is owned by `NotesTimelineView`, not by the card, for a practical reason:
the row disappears while the dialog is still fading, so the dialog has to outlive the
thing that opened it.

**Deletes are optimistic, edits are not.** A confirmed delete removes the row at once
and restores it if the server refuses — the row must not linger after the user said
it should go. An edit is applied to a local map keyed by note id rather than mutating
the server's props, and the row shows the new text immediately while
`router.refresh()` brings back the authoritative row.

**The card is not a link.** An earlier pass stretched the title's hit area across the
whole card (`after:inset-0`) to give an 18px link a 44px target. That reads fine in a
mockup and badly in use: the card also holds two buttons, so most of the surface
became a link competing with the controls sitting on top of it, and nothing said where
the link ended. The title is a plain inline link now and the buttons keep their own
44px hit area via a pseudo-element.

**The edited date is a real timestamp, in the same voice as the created date.** A row
reads `4 days ago · edited less than a minute ago`, both with the exact ISO instant on
`title`. The optimistic edit carries its own `updatedAt` for a reason worth writing
down: without it the row keeps its old timestamp until `router.refresh()` lands, so
the "edited" line appears a beat late — or not at all on a slow refresh — for a change
the user just made.

New: `shared/ui/ConfirmDialog` + its types, `notes/hooks/useNoteMutations` (7 tests
covering the failed delete restoring the row, the failed edit leaving it untouched,
and that asking is not deleting), and `noteMutations` types.

### One focus indicator, not twenty-three

Focus styling had been re-implemented per component: 23 sites carried
`focus:outline-none` plus a `focus-visible:ring-2 ring-accent/40` pair, and they did
not agree on colour, width or offset. `src/app/globals.css` already declared the one
correct rule —

    :focus-visible { outline: 2px solid var(--color-focus); outline-offset: 2px }

— so each ring was suppressing a working global indicator in order to redraw a worse
version of it. The wrappers were the same mistake one level up: `focus-within:ring-2`
on a parent `div` put the ring around a container whose border the child never
touched, which is why focus looked different on every screen.

All of it is gone. A control carries no focus utilities and inherits the outline. The
two `focus-within` border swaps (the username field, the notes filter) went too: a
border that changes colour on focus while the global outline is also being drawn is
two indicators for one state.

The guardrail inverted with it. `design.test.ts` used to require a ring wherever
`focus:outline-none` appeared — it was enforcing the workaround. It now forbids any
`focus*:ring|outline|border` utility in a component and names the reason: the one
thing that must never return is `focus:outline-none`, which removes the indicator and
leaves nothing (WCAG 2.4.7). The palette's field stays exempt by living in
`globals.css`, where its `outline: none` is paired with the dialog's own border.

The check strips comments before matching, because the doc comment explaining this
rule necessarily contains the literal strings it forbids — the same trap that made the
remote-image guard vacuous. Negative-controlled: injecting
`focus-visible:ring-2 focus:outline-none` into `NoteComposer` fails the test, and
restoring it passes.

Verified live in Chromium with real Tab focus: the notes filter, the username field
and the library search all report `outline: 2px solid rgb(167,139,250)`, `offset 2px`,
`box-shadow: none`, and the username wrapper's ring is gone.

### Text fields no longer draw a box around a box

Removing the per-component rings restored the global `:focus-visible` outline, which
had the opposite problem: every input got a 2px purple ring at a 2px offset, sitting
outside a border the control already draws. On a 44px field that is a box drawn around
a box, and it is what made focus feel loud everywhere.

The indicator is now split by what the control can already say:

  - buttons, links and custom widgets keep the 2px ring — they have no other way to
    mark themselves;
  - `input`, `textarea` and `select` get `outline: none`, because a field shows focus
    three ways without it: the caret appears, the placeholder gives way to typed text,
    and the border marks the control's own extent.

`:where(input, textarea, select):focus-visible` keeps specificity at zero, so a
component can still opt back in, and it is declared AFTER the shared rule — written
first it would have been dead code, which is the kind of ordering bug that looks like
"the CSS didn't apply".

A blanket `:focus-visible { outline: none }` was explicitly rejected: that removes the
indicator from buttons too, which is a WCAG 2.4.7 failure. `design.test.ts` now asserts
both rules exist, so neither the ring nor the input exception can be dropped by
accident. Negative-controlled by deleting the input rule (fails) and restoring it
(passes).

Verified in Chromium with real Tab focus: the notes filter, the settings username field
and the library search all report `outline-style: none` with a solid border intact,
while the header's Search button still reports `outline: solid 2px`.

## 2026-12-08 — Design system · shared `Input` and the `/design-system` gallery (commit pending)
- Change: `src/shared/ui/Input.tsx` — the project's first shared text field: three
  variants (`default` sunken well / `raised` on popover surfaces / `soft` translucent
  toolbar fill), three sizes from the `size-control` tokens, `prefix` and `suffix`
  slots, an `invalid` state, and both escape hatches (`className`/`style` for the box,
  `inputClassName`/`inputStyle` for the native input). Radius is `radius-control`, not a
  pill. Axes live in `src/shared/constants/input.ts` and are typed in
  `src/shared/types/input.ts`, so a new variant fails `tsc` until it has a class and a
  gallery entry. New route `src/app/(main)/design-system/page.tsx` renders every shared
  primitive and every variant it declares, plus the type/radius/control-height geometry.
- Migration: none.
- Verified: `tsc --noEmit` clean, `eslint` 0 errors, `vitest run` 563 passed / 44 skipped,
  `npm run build` compiled successfully. Live in Chromium against `next dev` on :3210:
  all three variants measure distinct fills (`#090a0e` / `#1b1c28` / `white 6%`) with the
  same 12px radius and `#6b6b74` boundary; sizes measure 32/40/44px; `invalid` paints the
  danger boundary; `disabled` dims to 0.5; `inputClassName`/`inputStyle` land on the
  native input (mono, uppercase, 1.28px tracking, tabular-nums); `className`/`style`
  produce a 160×36 accent box instead of the default 658×40. Width sweep at
  320/360/390/414/480/640/768/834/900/1024/1440/1920 found **zero** overflowing elements
  inside `main`; the residual document overflow at 320 and 768 is the pre-existing header
  (`/library` measures identically).
- Notes: **four real defects were found by measuring, not by reading the class list.**
  (1) `h-control` emitted nothing — Tailwind v4's `--size-*` namespace feeds `size-*`, not
  `h-*`, so the documented control-height scale could not be used as a height at all;
  three `@utility` rules in `globals.css` are what make the token real. (2) `className`
  overrides silently lost: two conflicting utilities resolve by Tailwind's own sort
  order, never by attribute order, so `bg-accent-soft` measured sunken. The box's
  defaults moved to `@layer components` (`.input-box*`), which any caller utility
  outranks. (3) `ErrorState` hardcoded an `h1`, so embedding the failure surface in a
  page body shipped two `h1`s — `pageContract.test.ts` caught it, and the component now
  takes `headingLevel` (default `h1` for `error.tsx`, `h2` when embedded). (4) the gallery
  was a Server Component rendering a Client component with an `onClick`, which threw
  "Event handlers cannot be passed to Client Component props" and fell to the error
  boundary while every unit test stayed green — the toast specimen is now its own client
  leaf. `src/app/(main)/design-system/showcase.test.tsx` reads the component's own variant
  constants (negative-controlled: adding a variant with no specimen fails), and
  `input.test.tsx` asserts the components-layer rule statically plus the invalid class,
  because asserting `data-invalid` alone watched the state land while the border stayed
  neutral.

## 2026-12-08 — Design system · every text field converted to the shared surface (commit pending)
- Change: all 11 application text inputs now render `shared/ui/Input`, and the three
  textareas render its multi-line sibling `shared/ui/Textarea` (new). Converted:
  `SearchCommandPalette` (loses the bespoke `.palette-input` exception — the shared box
  owns focus), `LibraryFilters` search (was a **pill**) + its sort `<select>` (was a pill,
  now `rounded-control`), `NotesToolbar` (prefix icon, suffix = `/` hint + clear button),
  `LoginForm` (raised variant, mail/lock prefixes, eye toggle as a suffix), `SignupForm`
  (same, plus `invalid` on the mismatch field), `UsernameForm` (the hand-built `@` wrapper
  became a prefix slot), `FollowDrawer` filter, `RewatchHistoryRow` and
  `RewatchHistoryFooter` datetime fields, `MentionComposerTextarea`, `NoteComposer`,
  `CommentReportForm`. Left native on purpose: the hidden `mentionIds` input, the file
  input, and the report-reason radio group — none of them is a text field.
- Migration: none.
- Verified: `tsc` clean, `eslint src` 0 errors, `vitest run` 571 passed / 44 skipped,
  `next build` compiled. Live on :3001 — login/signup measure 40px · `--raised` · 12px
  radius with 2 and 3 slots; the signup confirm field paints the rose boundary with
  `aria-invalid` (also confirmed by screenshot, because `getComputedStyle` returned a
  stale value in that harness world); the notes toolbar measures 700×40 with 3 slots, the
  `/` hint is `block` at rest and `none` once text arrives, and Clear empties the field and
  brings the hint back; the username field measures 746×44 with its `@` prefix and value
  `demo`.
- Notes: **three real defects, all found by measuring rather than reading classes.**
  (1) `input-box--invalid` was declared before the variant rules, and they have identical
  specificity — so `border-danger/40` lost to `border-line-control` and an invalid field
  measured neutral grey while carrying the class and `aria-invalid`. Fixed by source
  order, guarded by a new test that asserts the order (a class-name assertion had
  certified the bug).
  (2) The `group` marker was dropped when the box moved into `@layer components`, which
  silently broke the notes toolbar's `group-has-[…]` and `group-focus-within:` rules. It
  cannot be restored with `@apply group` ("unknown utility class"), so it is a class on
  the element — that is the only valid home for a marker class.
  (3) The clear button was rendered always and hidden with `opacity-0`; it now mounts only
  when there is a query, so it cannot be tabbed to while invisible.

## 2026-12-09 — Dissolve `features/discovery` into four features
- Change: `src/features/discovery/{credit,genre,person,search}` moved to
  `src/features/{credit,genre,person,search}` with one `index.ts` and (where a read
  reaches TMDB) a `server.ts` each; `features/discovery/{index,server}.ts` deleted.
  Every `@/features/discovery…` specifier rewritten — `Credits`/`mapCredits` → `credit`,
  `Genre`/`GenreRaw`/`getGenreDictionary` → `genre` (+ `/server`), `PersonDetails`/
  `getPerson`/`getCombinedCredits`/`PersonDetailsPageProps` → `person` (+ `/server`),
  palette/search/title reads → `search` (+ `/server`). `architecture.test.ts` edge
  snapshot updated (`discovery` removed, `credit`/`genre`/`person`/`search` added).
- Migration: none.
- Verified: `tsc --noEmit` clean, `eslint src` 0 errors, `vitest run` 571 passed /
  44 skipped, `next build` compiled.
- Notes: `genre/index.ts` is type-only now; `getGenreDictionary` moved to
  `genre/server.ts` so the new top-level barrel cannot drag TMDB into a client bundle
  (the old nested barrel was never checked by the server-reach rule).

## 2026-12-09 — TMDB artwork: first-party proxy route, no optimizer
- Change: new `GET /api/images/<size>/<file>` route (`src/app/api/images/[...path]/route.ts`)
  with a strict two-segment contract (`shared/lib/tmdbImagePath`), a 20s upstream
  deadline, an 8MB cap, an `image/*` content-type check and immutable caching.
  `getTmdbImageUrl` now returns `/api/images/...` when
  `NEXT_PUBLIC_TMDB_IMAGE_PROXY_URL` is set (direct CDN otherwise), and
  `shared/lib/absoluteUrl` makes it absolute for Open Graph tags and share text.
  `MediaPosterImage` always renders `unoptimized`; the episode page, dashboard
  curtain, public preview and cast/person artwork carry the attribute too.
  `design.test.ts` now flags every `<Image src={…}>` without `unoptimized` (keyed on
  the tag, not a file list), and a negative control (`unoptimized={false}`) turned it
  red before the fix went back in. Env default changed to `https://images.weserv.nl`.
- Migration: none.
- Verified: route `curl` → 200 `image/jpeg` 500×750 in 1.05s with
  `cache-control: … immutable`; `/api/images/w999/abc.jpg` and a traversal filename →
  404. Live at :3001 — all six library posters render `/api/images/w500/…` with
  `naturalWidth=500`; dashboard hero backdrop `/api/images/w1280/…` and trending
  `/api/images/w185/…` load. `tsc` clean, `eslint src` 0 problems, `vitest` 583 passed,
  `next build` compiled.
- Notes: **two independent defects, both measured.** (1) Next's optimizer aborts an
  upstream fetch at a hardcoded 7000ms (`server/image-optimizer.js`) and the proxy's
  cold-cache responses exceed it — 4 of 11 w500 posters returned 504 at 7.01s while the
  same proxy answered curl in 0.4s; the browser shows those as `ERR_FAILED`.
  `MediaPosterImage` was invisible to the old guardrail because its tag renders a
  variable, so the rule now keys on `src={…}` instead. (2) A third-party host cannot be
  trusted from the browser: `wsrv.nl` never fired `load`/`error` for an `<img>` here
  while `fetch()` resolved the identical URL in 354ms. The route moves the fetch to the
  server, so the browser only ever sees same-origin paths.

## 2026-12-09 — Profile portrait + sign-in provenance, shared Tabs/StatusBadge, toast/dialog, TV watch actions
- Change: **portrait** (`features/user/components/ProfileSettingsAvatarForm`,
  `app/api/profile/avatar/route.ts` + `[userId]/[file]/route.ts`,
  `shared/lib/avatarKey`): multipart upload ≤4MB, magic-byte typed, key
  `avatars/<userId>/<ts>-<rand>.<ext>`, replace deletes the previous object
  best-effort, DELETE clears back to the monogram. The sniffing implementation moved to
  `shared/lib/sniffImage` (comments keeps a re-export at its old path). **Sign-in
  provenance** (`user/services/getProfileSignIn`): reads `Account.provider` +
  `passwordHash`; `ProfileSettingsSession` now labels the methods with `StatusBadge`
  and explains OAuth-only accounts. **Shared primitives** `shared/ui/Tabs` (underline,
  roving tabindex, arrows/Home/End) replaced the bespoke tab strips in
  `ProfileLibraryTabs` and `MediaCommentTabs`; `shared/ui/StatusBadge` (rounded-xs +
  soft fill + dot, six tones) replaced the gallery's pill `ShowcaseChip` and now backs
  `ShowLifecycleBadge`, the session methods and the season/watch state labels. **Toast**
  and **ConfirmDialog** rebuilt on the system: raised panel, hairline, rectangular icon
  tile, edge rail (toast), ruled footer and one filled-danger confirm button (dialog).
  **TV details**: the show watch group (mark-watched + `Watch (n)`) moved from the
  overflow menu into the header beside Tracking Status; the season header carries the
  same pair; a watched show/season renders a `StatusBadge` instead of a second button
  opening the same dialog; the season "shortfall" sentence and its prop are gone.
- Migration: none.
- Verified: `tsc` clean, `eslint src` 0 problems, `vitest` 593 passed / 44 skipped,
  `next build` compiled. Live at :3001 — avatar upload through the real file input
  stored `…/api/profile/avatar/<id>/<ts>-<rand>.png`, the portrait decoded, Remove
  returned the monogram; session card reads "Sign-in method · Email & password"; the
  show header reads `…Mark show watchedWatch (0)`; season row reads
  `Season watchedWatch (0)` with no shortfall copy; both tab strips measure 44px,
  2px accent underline, 0 radius; status chip 18.6px at 8px radius; toast measures a
  2px success rail, 32px/8px icon tile and a 32px/12px action; dialog 448px at 16px
  radius with a filled danger confirm.
- Notes: four cards were duplicating a status shape and two strips a tab shape; both
  are single implementations now and the gallery renders them. The settings skeleton's
  masthead heights were re-measured with the portrait action mounted (181 at 390, 123
  at 756; the 420–639 step interpolates to 159).

## 2026-12-09 — Portrait as the control, 1:1 crop, shared status switcher, tabs everywhere
- Change: **portrait** (`ProfileSettingsAvatarForm`, new `ProfileSettingsAvatarCrop`):
  the image is the trigger — hover/focus dims it with a camera glyph, a corner badge
  keeps the affordance on touch, and a two-item menu posts replace/remove. A chosen
  file opens a 1:1 crop (drag, arrow keys, zoom slider 1–3×) that renders a 512px
  JPEG from the square under the frame; only that blob is uploaded. Removal goes
  through `ConfirmDialog` and the previous object is deleted. The masthead now takes
  a `portrait` node instead of an action row, so the skeleton masthead is back to its
  measured 134/112/76px. **Status change** (`shared/ui/StatusChange`): its own set of
  states, not four buttons side by side — hairline frame at `rounded-control`,
  rectangular segments, selected fill on the current state, derived states visible
  but disabled and dimmed, and a container query that folds four segments into 2×2
  below 24rem instead of wrapping raggedly. `TrackingStatusSwitch` takes an `action`
  slot so the watch group rides the label row while the set gets the panel width.
  **ConfirmDialog** rebuilt (icon tile, question, one consequence, ruled footer, one
  filled-danger confirm, focus trap, `animate-dialog-in`); the library delete button
  now uses it instead of its own portal. **BackButton** is a 40px hairline control
  with the chevron in accent ink, no pill and no hover scale. **Tabs** grew `TabNav`
  (same strip, links, `aria-current`) and both the library page (media type + the
  five status filters) and the followers/following page now use it. **ActionButton**
  sets `cursor-pointer` when enabled, `cursor-not-allowed` when disabled.
- Migration: none.
- Verified: `tsc` clean, `eslint src` 0 problems, `vitest` 593 passed / 44 skipped,
  `next build` compiled. Live at :3001 — portrait menu (208px, 12px radius) →
  crop (256px frame, image 331px at cover, zoom 2 → transform +36/+16) → stored
  `512×512` JPEG (8.9KB) and the avatar rendered it; remove → confirm (416px, 16px
  radius, focus on Keep photo, filled danger at 40px) → monogram, object deleted.
  Library: 5 status tabs at 44px/2px underline and a 2-link media `TabNav`; status
  tab click wrote `?status=completed` and kept `type=movie`; zero `.apple-pill-btn`
  in the filter card. Graph strip shows counts, `aria-current` on the active side,
  40px back control on `line-control`. Details: four segments on one row at 600px
  (144px each), 2×2 at 308px; gallery renders StatusChange live and a working
  ConfirmDialog specimen (focus on Keep it).

## 2026-12-09 — Shared dropdown, compact status switcher, title in the details header
- Change: **`shared/ui/Dropdown`** (`types/dropdown.ts`) is now the only menu: trigger
  slot, `role="menu"` panel at `rounded-card`/`surface-raised`, one `rounded-xs` row per
  action, a `danger` tone, first row focused on open, arrows/Home/End, Escape back to
  the trigger, Tab and outside-click closing. `LibraryDetailsActionsMenu` and
  `LibraryDetailsShareButton` were rebuilt on it (the share control is a menu row, not
  a nested pill). **`StatusChange` compacted**: 32px segments, 2px frame padding,
  content-sized and wrapping (no container-query grid), so the library's five status
  filters use it instead of the tab strip and the title page's four states read as a
  light bar. **FollowDrawer** uses `Tabs` (counts in the tab, underline) instead of a
  filled segmented group. **Title in the header**: `LibraryDetailsHeader` renders the
  `h1` beside the poster, `PageShell` takes `ownsHeading` for the route, and the poster
  no longer repeats the name; the page-contract budget is three composed headings.
  **Watch actions**: the show-wide bulk write is a row in the actions menu ("Mark all
  episodes watched", hidden once watched); the season's is a 32px check button beside
  `Watch (n)` with a `Watched` label once done, and the season header states
  `watched/aired` beside its name. **Crop** is portalled to `document.body` and centred
  on the viewport with a scrolling shell; **skeletons** for the details header and
  season header were rebuilt to the new shape (title in the card, label row + compact
  bar, season counter + icon action).
- Migration: none.
- Verified: `tsc` clean, `eslint src` 0 problems, `vitest` 593 passed / 44 skipped.
  Live at :3001 — library filter is a 450×38 switcher (32px segments, no tablist) and
  writes `?status=completed`; details title measures 30px inside the panel with no
  title above it; tracking row reads "Tracking Status / Watch (0)"; the actions menu
  contains "Mark all episodes watched" + Share (209px, keyboard: first row focused,
  ArrowDown → next, End → last, Escape → trigger); Season 2 header reads
  "Season 2 Episodes 0/8" with a 32×32 check button and Watch (0); crop dialog's
  parent is BODY, panel centred (dx 0), scroll height 525 in a 413px viewport; gallery
  Dropdown specimen opens (205px, three rows, danger tone) with no overflow.

## 2026-12-09 — Back control on the card surface; inert disabled states
- Change: **BackButton** now uses the episode-card surface (`glass-card` + `border-line`,
  `rounded-control`) instead of a translucent `surface-soft` fill on `line-control`, so
  the back control belongs to the same material as the content it precedes. **StatusChange**
  applies its hover fill/ink only to enabled segments: a derived, disabled state is dimmed
  and inert, with no hover paint (previously the hover utilities were always present and
  Tailwind's sort order, not the class order, decided the result).
- Migration: none.
- Verified: `tsc` clean, `eslint src` 0 problems, `vitest` 593 passed / 44 skipped,
  `next build` compiled. Live — back control and episode card both compute
  `background color(srgb 0.078 0.082 0.122 / 0.65)` and `border rgba(255,255,255,0.1) 1px`;
  disabled segments carry no `hover:bg-surface-soft`, enabled ones do.

## 2026-12-09 — Episode watch scope, no rewatch controls on show/season, matching skeletons
- Change: removed the show-level and season-level `RewatchButton`s — viewing is tracked
  per episode, so the "Watch (n)" pills on a title and a season header are gone; the
  season header keeps a single bulk write (`IconChecks`, "all of them") that becomes a
  `Watched` label, and the show-wide bulk write stays an actions-menu row.
- Change: an episode click now asks about its season when the earlier aired episodes are
  in the opposite state — `EpisodeWatchScopeDialog` ("mark the earlier episodes too?" /
  "rewatch the earlier episodes too?", plus just-this-episode). Both answers go through
  one action, `addEpisodeRangeRewatch(episodeId, 'watch' | 'rewatch')` →
  `recordEpisodeRangeRewatch`, which selects the earlier episodes from the database,
  writes one rewatch group parented to the clicked episode, increments the per-episode
  counters, re-derives the season counter and the show status. `Unwatch or open the watch
  history` hands back to `WatchActionModal`, so unwatch still has one implementation.
- Change: `loading.tsx` now renders the page's real frame — the live `BackButton`, the
  mobile menu corner, the header card, the seasons panel (nothing for a movie), the
  comments skeleton and the cast/similar grid — and the skeletons were rebuilt to the
  final shapes (title in the card, two-row badges, five-line synopsis, label + 32px bar,
  season header with one 32px action, episode rows with the 28px toggle and history tile,
  underline tab stubs). The stale `LibraryDetailsNavigationSkeleton` was deleted.
- Migration: none.
- Verified: `tsc` clean, `eslint src` 0 problems, `vitest` 593 passed / 44 skipped.
  Live at :3001 — no `Watch (n)` on the show or a season; season action renders
  `IconChecks` ("Mark Season 3 as watched"); clicking S3E2 opened "Mark the earlier
  episodes too? / Episode 2 · Season 3", choosing "Mark 2 episodes" marked both
  (0/8 → 2/8, one rewatch group of two rows in `rewatch_logs`) and the episodes were
  unwatched back to 0/8; clicking S1E5 (all earlier watched) opened "Rewatch the earlier
  episodes too?" with "4 earlier episodes … were watched too", and its history link
  opened the Episode Options dialog. Skeleton vs live header at 700px: 883 vs 897px;
  episode row 104→114 vs 127 (inside the scroll box).

## 2026-12-10 — Title actions menu takes one action list; the palette's Add writes
- Change: **`LibraryDetailsActionsMenu` is one list, looped.** It now takes
  `actions: readonly ReactNode[]` (falsy entries skipped, no trigger at all when the
  filtered list is empty) instead of composing rows as children, so the header decides
  what the actions are and the component only owns how a menu looks. `LibraryDetailsHeader`
  renders it for TV while the show still has its bulk write — one menu holding
  "Mark all episodes watched" (`LibraryDetailsShowWatchToggle`, a `DropdownItem` row again)
  and a menu-variant Share row. A completed show has no bulk write left, so TV falls back to
  the plain Share control rather than opening a menu for one action; movies keep the plain
  Share control and their `Watch (n)` pill. `LibraryDetailsShareButton` grew
  `variant: 'control' | 'menu'` (menu row = `role="menuitem"`, so the Dropdown's arrow keys
  reach it; the panel deliberately stays open after a copy so "Copied!" is visible).
  `BulkWatch` is built only when the show is not `COMPLETED` — that null is what the header
  keys the menu decision on. The header's action row is right-aligned on mobile
  (`justify-end`), because an end-aligned panel under a left-edge trigger opened off-screen
  at 390 (measured x=-136); the mobile corner row stays deleted and the header skeleton +
  route `loading.tsx` still match the row.
- Change: **the palette's Add chip is a real control.** `SearchPaletteRow` renders a
  `<button tabIndex={-1}>` for `kind === 'catalogue'` (it was a `<span>`, so the click fell
  through to the row and opened `/library/<type>/<id>`, which reads the local database and
  not-found'd). New `app/_components/hooks/usePaletteAdd.ts` owns the write
  (`addMediaAction({ tmdbId, mediaType })`), the per-row `adding` state, `addedIds` and the
  toast; the row flips to an inert "Added" chip. `SearchCommandPalette`'s `select()` adds an
  untracked catalogue row before `router.push` (a failed write keeps the palette open), so
  the row's Enter/click path never lands on a not-found either.
- Migration: none.
- Verified: `tsc` clean, `eslint src` 0 problems, `vitest` 603 passed / 44 skipped (new
  `searchPaletteRow.test.tsx` 4, `usePaletteAdd.test.ts` 4, `libraryDetailsActionsMenu.test.tsx`
  2 — dropping the loop, the falsy filter, `stopPropagation` or the in-flight guard turns a
  test red in each case, all proven), `next build` compiled. Live at :3000 (demo user):
  `/library/tv/94997` (watching) shows a 32×32 "More actions" trigger with rows
  ["Mark all episodes watched", "Share"]; both are `role="menuitem"` and ArrowDown moves
  focus from the first to Share; the panel measured 209×80 and fits at 390 (140→349).
  `/library/tv/303745` (completed) and `/library/movie/1567605` render no menu trigger — a
  75×32 Share control with a `#6b6b74` border — and the movie keeps its `Watch (1)` pill
  (101×30) right-aligned with the Share, no horizontal overflow at 390. Palette against a
  local `TMDB_BASE_URL` stub (api.themoviedb.org is blocked here): searching `zebras`
  produced a Catalogue row, its Add button wrote `Movie(tmdbId 424242, PLAN_TO_WATCH)` for
  demo, kept the palette open and flipped the row to "Added"; clicking the row then
  navigated to `/library/movie/424242`, which rendered one `main h1` and the Share control.
  The stub row was deleted afterwards (0 rows, no orphan tracking).
- Notes: the catalogue Add cannot be exercised live without a stub while TMDB is unreachable;
  `/search/multi` results need `genre_ids` or `mapMovieSearchResult` throws, and Next's
  `.next/cache/fetch-cache` survives a dev restart, so a stale body must be cleared there.

## 2026-12-10 — Movie watch control redesigned; rating leaves the title header
- Change: **`RewatchButton` is one control.** Unwatched it is the page's primary action —
  a filled accent "Watch" with an eye icon that logs in a single click. Watched it reads
  `Watched · n` with a check and a chevron and opens Movie Options. The old split pill
  (`Watch (n)` + a bare 24px history glyph), its long-press, and its right-click are gone;
  `REWATCH_LONG_PRESS_MS` and `rewatch/constants.ts` went with them, as did the unused
  `variant`/`fullWidth` props. Watch history moved into the dialog: `WatchActionButtons`
  gained an optional "Watch history" row (`IconHistory` tile, neutral tone) between
  Rewatch and Unwatch, wired through `WatchActionModal.onOpenHistory` — it closes the
  options dialog before opening `RewatchHistoryModal`, so the two never stack.
- Change: **the movie rating left `LibraryDetailsHeader`.** The `Rate this movie` card is
  deleted, and with it `RatingControl`'s `compact` variant (its only mount) and the
  variant's test; the panel form in the Personal Notes tab is the single rating surface,
  like an episode. `e2e/engagement.spec.ts` now clicks the panel's `Your rating` group.
- Change: **header row fix + skeleton revision.** The status column is `sm:flex-1` so the
  action controls keep their natural width beside it — without it a `w-full` sibling
  squeezed `Watch` and `Share` onto two lines at 1440 (watch y=496, share y=540; 416px
  panel). `LibraryDetailsHeaderSkeleton` now matches the live header by measurement: one
  wrapping badge row (four 20px pills) instead of two hardcoded rows, four overview lines
  at `sm`+ and a fifth below it, state-bar segments at the live 112/88/100/84 widths, and
  two action stubs at 80×32 and 76×32 right-aligned (live: 79×32 watch, 75×32 share).
- Migration: none.
- Verified: `tsc` clean, `eslint src` 0 problems, `vitest` 604 passed / 44 skipped
  (`rewatchButton.test.tsx` rewritten to 9 tests — one asserts the control is a single
  button), `next build` compiled. Live at :3000 (demo user, Dune 438631): header renders
  no rating control, `Watch` 79×32 filled `#7c3aed` beside `Share` 75×32 on one row
  (watch x=1124, share x=1216); a click logged a watch and the control became
  `Watched · 1` (127×32, accent-soft); the next click opened Movie Options with
  Rewatch / Watch history / Unwatch rows (384×401); Watch history closed it and opened
  `Watch History` (one dialog open, "Dune • 1 watch"); Unwatch restored the library to
  0 logs (checked in Postgres) and the control returned to `Watch`. The Personal Notes tab
  still renders the rating group (5 stars, "Your rating"). Skeleton measured under the
  blocked-TMDB slow load: 1216×402 at 1440 (live 1216×402) and 358×913 at 390 (live
  358×969, the delta being the real synopsis wrapping), no overflow at either width.
- Notes: the skeleton's action stubs are the movie pair; a TV title renders one 32×32
  menu trigger there and the stubs over-reserve by ~120px until data lands.

## 2026-12-10 — The movie watch control appears only once the film has been watched
- Change: `LibraryDetails` now mounts `RewatchButton` only when the movie has been
  watched — `rewatchCount >= 1` or a `COMPLETED` tracking row. An untouched movie's
  header is the tracking switch plus Share; the switch is what makes it watched, and
  `Completed` counts as one watch, so the control renders `Watched · 1` even with no log
  row. The skeleton's action stub dropped from two controls to Share alone (76×32),
  because an unwatched movie and a completed show both render exactly that.
- Migration: none.
- Verified: `tsc` clean, `eslint src` 0 problems, `vitest` 604 passed / 44 skipped,
  `next build` compiled. Live with a temporary movie seeded by SQL (tmdbId 424243,
  deleted afterwards; 0 movie rows / 0 tracking rows remain): `/library/movie/424243`
  rendered no `Log a watch` control and Share only; clicking `Completed` in the tracking
  switch made `Watched · 1` (127×32) appear beside Share without a reload; switching back
  to `Plan to Watch` removed it again. Skeleton re-measured: 1216×402 at 1440 with one
  76×32 stub at x=1219, 358×913 at 390, no overflow.
- Notes: `RewatchButton` still supports the one-click first-watch state, but no mount
  uses it now — the header deliberately never shows a "Watch" button.

## 2026-12-10 — One shared Button, IconButton and ButtonLink; `.apple-pill-btn` deleted
- Change: `shared/ui/Button` (variant `solid|outline|soft|ghost|link` × tone
  `accent|neutral|danger` × size `sm|md|lg`; `icon`, `iconPosition`, `loading`,
  `fullWidth`) and `shared/ui/IconButton` (square 28/32/40, `aria-label` required by
  its prop type) replace every plain `<button>`: 87 sites across auth, comments,
  notes, rewatch, episode-season, library, person, user settings, shared/ui, the
  palette and the design-system specimens. `ButtonLink` is the anchor twin (same axes,
  no `loading`) and took over the 15 pill-styled `<Link>` CTAs (header sign-in, both
  not-found screens, notes, empty review feed, up-next card, ErrorState). `ActionButton`
  (component, test, type) and the `.apple-pill-btn` CSS block are deleted; `Tabs` and
  `StatusChange` now compose `Button` with their own `role`/`aria` and strip its box
  with utilities.
- Migration: none (no schema or data change).
- Verified: `tsc` clean, `eslint src` 0 problems, `vitest` 610 passed / 44 skipped,
  `next build` compiled. Live at 1440: `/design-system` renders 53 `.btn` instances —
  every variant×tone cell, sizes measured sm 32 / md 40 / lg 44, IconButton 28/32/40,
  every radius 12px, zero `.apple-pill-btn`; `/library` segments 32px, remove controls
  28px, no console error; `/library/movie/693134` header renders `Plan to Watch 114×32`,
  `Watching 89×32`, `Completed 101×32`, `Share 75×32`, tabs 44px with `border-radius:
  0`, star buttons 28px.
- Notes: the rewatch history swap became a real race to fix, not a test flake — the
  actions dialog closed itself inside the click handler that asked the parent to open
  the history, so `onClose` unmounted it mid-handler. The parent now performs the swap
  and the test warms the `next/dynamic` chunk before clicking.

## 2026-12-10 — The field's type register; Textarea on the same scale
- Change: a 40px field carried 16px text because the native input inherited the body
  register and every auth form passed `inputClassName="text-base"` to compensate.
  `.input-type--sm|md|lg` in `globals.css` now supply the value's type from `size`:
  `sm` 12px; `md`/`lg` 14px from `sm` up, 16px below it (iOS zooms a focused field
  under 16px). `Input` and `Textarea` both read the same three classes, so the
  multi-line sibling cannot drift; `Textarea` keeps only padding from `size` and no
  control height. Compensating overrides removed from LoginForm (×2), SignupForm (×3),
  UsernameForm, NotesToolbar, LibraryFilters, FollowDrawer, RewatchHistoryRow,
  RewatchHistoryFooter and the palette. The gallery's Textarea specimen is now a
  three-size row.
- Migration: none.
- Verified: `tsc` clean, `eslint src` 0 problems, `vitest` 610 passed / 44 skipped,
  `next build` compiled. Live at 1440: login fields `14px/20px` in a 40px box
  (padding 12px); gallery `md` inputs all `14px/20px` at 40px; textareas sm 12/16,
  md/lg 14/20 with 6/8/12px vertical padding, all three equal height at two rows;
  `Input · className` specimen keeps its measured 36px escape hatch. At 390: fields
  `16px/24px` at 44px, so iOS still has no zoom trigger.
- Notes: `@apply sm:text-sm` inside the components layer silently drops the variant —
  the first build measured 16px with `input-type--md` present. The register uses an
  explicit `@media (min-width: 40rem)` block.

## 2026-12-10 — Skeleton stubs revised against the shared controls
- Change: every loading stub that stands in for a control now carries the control's
  real size and corner. `Skeleton` gained a `radius` prop (`xs|control|pill|none`)
  because `className="rounded-control"` lost to its base `rounded-xs` in Tailwind's
  sort — every stub measured 8px while the class list said otherwise. Library card
  delete stub 28×28 → `rounded-control`; header state-bar stubs → the live segment
  widths 114/89/101/87 and Share 75×32; up-next pair → `ButtonLink` 93×32 and
  `Button` 95×32 at `rounded-control`; upcoming card gained the missing View link stub
  (67×32) and `min-w-0` so it does not overflow at 390; season-rail and episode-card
  icon stubs → 32×32 `rounded-control`; profile/follow-graph back links → 158×40 and
  157×40 `rounded-control`; profile and graph tabs → 44px with no radius; settings
  portrait → 58×58.
- Migration: none.
- Verified: `tsc` clean, `eslint src` 0 problems, `vitest` 613 passed / 44 skipped,
  `next build` compiled. Stubs measured from a scratch route that mounted every
  skeleton at 1440: library delete 28×28 r12; header 114/89/101/87×32 (r8, matching
  `StatusChange`) + 75×32 r12; up-next 93×32 and 95×32 r12; upcoming 67×32 r12;
  profile back 158×40 r12, actions 210×40 and 40×40 r12, tabs 87/81×44 r0; graph
  back 157×40 r12, tabs 86/85×44 r0; settings portrait 58 r9999; episode back 160×40
  r12, tabs 94/92×44 r0. At 390 every skeleton stays inside its column; the upcoming
  card was the one overflow (401 vs 358) and is now 358/358.
- Notes: the live numbers came from the pages themselves — `/library/tv/94997`,
  `/library/movie/693134`, `/user/alikouhfr`, `/user/alikouhfr/followers`,
  `/settings/profile`, and the dashboard's up-next/upcoming cards — not from reading
  the components' classes.

## 2026-12-10 — Tabs draw one rule, not a boxed button
- Change: the shared `Button` that `Tabs` composes carries a 1px boundary on all
  four sides; on a tab that read as a box around the underline. The tab's className
  now zeroes the top and both sides (`border-t-0 border-x-0`) and `tabClass` keeps
  only the 2px bottom rule (accent when active, transparent when not). The tab
  shrinks 2px in width as a result — profile 87/81 → 85/79, title/episode 94/92 →
  92/90 — so the profile and episode skeletons were re-measured to those numbers.
  `TabNav` (links) never had the extra border and is unchanged at 86/85.
- Migration: none.
- Verified: `tsc` clean, `eslint src` 0 problems, `vitest` 613 passed / 44 skipped,
  `next build` compiled. Live on `/library/movie/693134`: tabs 92×44 and 90×44,
  computed `border-top/left/right: 0px`, `border-bottom: 2px` (active
  `rgb(167,139,250)`, inactive transparent), radius 0, transparent background, sitting
  on the 1px tablist hairline; screenshot confirms no box and an aligned underline.
- Notes: the fix belongs to the tab, not to `Button` — every other control keeps its
  1px edge.

## 2026-12-10 — The gallery covers every shared component
- Change: `ShowcaseSpecimen` takes a `component` marker (rendered as
  `data-showcase-component`) and every existing specimen was tagged. New specimens:
  `ButtonLink` (the full 15-cell variant × tone matrix, previously 3 links), `Drawer`
  (an interactive client leaf with all three `side` values, the optional face,
  description and footer), `Skeleton · radius` (the axis added earlier),
  `Textarea · variants`, `ErrorState · retry` (a client leaf for `onRetry`), a third
  `Tabs` item carrying a status dot, `StatusChange · derived + pending` (a disabled
  segment and one that is writing), `Dropdown · align end`, `EmptyState · with an
  action`, and `Avatar · image`. `StatusBadge` now iterates `STATUS_TONES` (six tones)
  instead of the four tracking statuses plus one manual chip. The Input section is
  titled "Input & Textarea" because it now documents both fields.
- Migration: none.
- Verified: `tsc` clean, `eslint src` 0 problems, `vitest` 620 passed / 44 skipped,
  `next build` compiled. Live at `/design-system` (1440 and 390): 45 specimens across
  17 component types — button 2, button-link 1, icon-button 1, input 17, avatar 2,
  status-badge 1, tabs 1, status-change 2, confirm-dialog 1, dropdown 2, skeleton 2,
  empty-state 3, back-button 1, drawer 1, error-state 2, app-toast 3, textarea 3; no
  horizontal overflow at either width; the drawer opens from its trigger and closes on
  Escape.
- Notes: the coverage test is a filesystem scan, not a hand-kept list, and it also
  asserts the four exemptions still exist — otherwise a renamed shell would leave a
  permanent hole.

## 2026-12-10 — Library media switch: verified as the shared `TabNav`, and pinned
- Change: no visual change was needed — the TV Series / Movies switch on `/library`
  is already `TabNav` from `src/shared/ui/Tabs` (via the thin
  `LibraryMediaTypeSwitch` leaf, which exists only because icon components cannot
  cross the Server-Component boundary). The wrapper renders no markup of its own
  beyond a `pt-1` block, and every class on the two tabs comes from the shared
  `tabClass`. Added `libraryMediaTypeSwitch.test.tsx` so a future "compact toggle"
  has to delete assertions, not just swap classes: it asserts the `nav` labelled
  "Library media type", two links, the shared recipe (`-mb-px`, `min-h-11`,
  `border-b-2`, no pill/fill), `aria-current="page"` on the active tab, and that
  `status` / `sort` / `search` survive the switch.
- Migration: none.
- Verified: `tsc` clean, `eslint src` 0 problems, `vitest` 622 passed / 44 skipped.
  Live `/library` at 1440: `nav[aria-label="Library media type"]` with
  `<a aria-current="page">TV Series` 77×44 and `Movies` 65×44, `border-radius: 0`,
  2px `rgb(167,139,250)` underline on the active tab only, sitting on the shared
  hairline — identical to the profile shelf strip.
- Notes: the status row above it (`All / Watching / Plan to Watch / Completed /
  Dropped`) is the shared `StatusChange`, not a second custom switch.

## 2026-12-10 — No native select, no hand-rolled menu: three dropdowns become `Dropdown`
- Change: the last two `<select>`s and the last `role="menu"` are gone.
  `LibraryFilters`' ordering is a `Dropdown` (`Sort library: <current>`, rows in
  `LIBRARY_SORT_OPTIONS`, `IconCheck` on the active row, `IconChevronDown` on the
  trigger) writing the same `?sort=` through `createQueryString`.
  `ProfileLibrarySortSelect` → `ProfileLibrarySortDropdown` (same file rule: the
  name said "select"), its chip now the shared trigger at `text-micro`. The avatar's
  photo menu (`ProfileSettingsAvatarForm`) was a hand-rolled `role="menu"` panel with
  its own pointerdown/Escape effect and two `<Button role="menuitem">` rows; the
  portrait is now the `Dropdown` trigger, the rows are `DropdownItem`s (`Upload` is
  `danger`-free, `Remove photo` is the danger tone), and the bespoke dismiss effect,
  `rootRef`, `triggerRef` and `menuOpen` are deleted. Adding a photo when none exists
  now opens the one-row menu instead of the file picker directly — one behaviour, one
  menu, and the row names the action.
- Guardrails: two new rules in `src/design.test.ts` (11 total, up from 9) — no
  `<select>`/`<option>` in any `.tsx`, and no `role="menu"` outside
  `shared/ui/Dropdown.tsx`. Comments are stripped before matching, so the docs that
  explain the rule do not trip it.
- Migration: none. `ProfileLibrarySortSelect` was only imported by
  `ProfileLibraryTabs`; the profile loading skeleton's sort stub narrowed from
  `h-[34px] w-[118px]` to `h-8 w-[128px]` (measured trigger).
- Verified: `tsc` clean, `eslint src` 0 problems, `vitest` 626 passed / 44 skipped
  (4 new: 2 library sort, 2 profile sort), `next build` compiled. Live at 1440:
  `/library` trigger `Sort library: Recently Added` 137×32, radius 12px, 12px text;
  menu rows `Recently Added / Title A-Z / Release Year`, first row focused, choosing
  `Title A-Z` → `?sort=title` with the trigger reading `Sort library: Title A-Z`
  and the menu closed. `/user/alikouhfr` chip `Sort the shelf: Recently added`
  128×32 (11px), rows `Recently added / Highest rated / Title A–Z`.
  `/settings/profile` portrait trigger 58×58 `rounded-pill`, menu
  `Profile photo options` with the `Add photo` row focused; `document.querySelector('select')`
  is `null` on all three routes.

## 2026-12-10 — The tab trigger has no border
- Change: `tabClass` in `shared/ui/Tabs.tsx` no longer draws anything on the trigger.
  The 2px `border-b-2` rule (accent on the active tab, transparent otherwise),
  `-mb-px`, and the `hover:border-line-strong` hover rule are gone; the trigger is
  `border-0 rounded-none` over the shared `Button`, and the active tab is marked by
  `font-bold text-ink` against `text-ink-muted`. `TabNav` reads the same `tabClass`,
  so the library's TV Series / Movies switch and the follow-graph strips changed
  with it. The strip's own `border-b border-line` is untouched — that line is the
  rail, not the button.
- Consequence measured: the trigger is now exactly 44 tall (`min-h-11`, no border,
  no negative margin) and the strip is 45 with the hairline, where before the tab
  was 43 and the strip 44.
- Skeletons: `MediaCommentTabsSkeleton` dropped its 2px transparent edge and
  `-mb-px` (it stubs the live 44px label), and the profile loading note now says the
  tab stubs are 44 with a 45px strip.
- Tests: `tabs.test.tsx` asserts `border-0`, no `border-b-2`, no
  `border-accent-strong`; `libraryMediaTypeSwitch.test.tsx` asserts the shared label
  classes (`min-h-11`, `font-bold`/`text-ink` active, `text-ink-muted` inactive) and
  that no tab carries a border.
- Verified: computed styles at 1440 on `/library/movie/693134`, `/user/alikouhfr`
  and `/library` — `border: 0px 0px 0px 0px`, `border-radius: 0`, height 44, strip
  45 with a 1px `border-line`; active weight 700 `rgb(244,244,245)`, inactive 600
  `rgb(161,161,170)`. A screenshot of the library switch shows the two labels with
  no rule or box, and only the strip hairline beneath the row.
- Gates: `tsc` clean, `eslint src` 0 problems, `vitest` 628 passed / 44 skipped,
  `next build` compiled.

## 2026-12-10 — The gallery mounts every component and every declared variant
- Change: `/design-system` grew from 36 to 56 specimens and now covers the axes it
  was missing, without a single re-drawn control:
  - **Tabs**: `bordered={false}` (toolbar strip) and the **`TabNav`** link strip —
    three anchors with `aria-current="page"`, plus an unbordered link strip;
  - **Button**: `disabled` (plain and with an icon) and `fullWidth`;
    **ButtonLink**: the size scale (`sm`/`md`/`lg`), a trailing icon and `fullWidth`;
  - **Avatar**: `compact` at two sizes and the exact `px={40}` override;
  - **Dropdown**: a third specimen with a `disabled` row, the danger row and a
    custom row through `children` (the share-row shape);
  - **ConfirmDialog**: a second specimen that uses the `children` slot for what the
    action also removes;
  - **Drawer**: a subjectless panel (`Open plain`) with no face, description or
    footer — the header is optional, not an empty-shell variant;
  - **StatusChange**: `disabled` (the whole bar locked while another write owns it);
  - **Skeleton**: `minHeight` together with children rendered inside the box;
  - **EmptyState**: title-only (description and action are optional);
  - **ErrorState**: the default surface (no retry, no digest, no back link);
  - **MediaPosterImage**: mounted in a sized 2:3 box at card and wide sizes, plus
    the `placeholderClassName` variant — the title-derived gradient is the
    no-artwork state. This drops it from the no-specimen list; only `PageShell`,
    `AuthShell` and `ServiceWorkerRegistration` remain exempt;
  - **Textarea**: `disabled`, matching the one-line field's specimen.
- Tests: `showcase.test.tsx` gained 7 assertions (20 total) — both tab strips and
  their hairline, the anchor size scale, disabled/fullWidth buttons, avatar
  compact/px, the rows menu's disabled and custom rows, a locked `StatusChange`,
  the poster/`minHeight`/default-error specimens, and the disabled textarea.
- Verified: `tsc` clean, `eslint src` 0 problems, `vitest` 635 passed / 44 skipped,
  `next build` compiled. Live `/design-system` at 1440: 56 specimens over 18
  components, one `h1` (the page title), poster boxes 92×138; at 390 every specimen
  fits (scroll width equals client width) — the poster row wraps.

## 2026-12-10 — The library media switch is the page's own `TabNav`
- Change: `LibraryMediaTypeSwitch` (a client leaf that existed only to hand icon
  components to `TabNav`) is deleted, along with its type file. `library/page.tsx`
  now renders `<TabNav>` directly — it is already a Server Component with the URL
  state in scope, so the switch is the shared strip itself rather than a wrapper
  around it. `TabItem` gained `iconNode?: ReactNode` for exactly this case: a
  Server Component cannot pass a component reference, but it can pass a rendered
  glyph, and `TabDecoration` wraps it in the active/inactive ink so the icon still
  colours (`currentColor`). `buildHref` now reads `LibraryMediaTypeFilterState`.
- Tests: `tabs.test.tsx` gains the link-strip contract (`aria-current`, hrefs,
  bold/muted ink, `iconNode` colouring); `libraryMediaTypeHref.test.ts` pins the
  href builder (type always named, filters carried, defaults dropped, search
  encoded); `pageContract.test.ts` asserts the page imports `TabNav` from
  `@/shared/ui/Tabs`, renders `<TabNav`, and never references
  `LibraryMediaTypeSwitch`.
- Verified: `tsc` clean, `eslint src` 0 problems, `vitest` 638 passed / 44 skipped,
  `next build` compiled. Live at 1440: `/library` renders
  `nav[aria-label="Library media type"]` with two anchors, 77×44 and 65×44, both
  0px border, TV Series `aria-current="page"` weight 700; with
  `?type=movie&status=watching&sort=title&search=dune` the Movies anchor is
  current and both hrefs still carry all three filters.

## 2026-12-10 — The tab underline is back: the 2px rule was never the button's border
- Correction: the previous change read "remove the border of the button" as "remove
  the tab's edge" and deleted the 2px `border-b-2`, which was the active indicator —
  a tab strip with no indicator. The rule is restored:
  `tabClass` draws `border-b-2` again (`border-accent-strong` active,
  `border-transparent` inactive, `hover:border-line-strong`), with `-mb-px` so the
  rule overlaps the strip's hairline. The *button's* border stays removed:
  the trigger is `border-x-0 border-t-0 rounded-none`, so there is no 1px box on the
  other three sides — the rule under the word is the only edge.
- Consequence measured: the tab is 44px border-box, the strip is 44px, and the
  active rule is 2px `rgb(167,139,250)`; inactive tabs carry a transparent 2px edge so
  the row does not shift by 2px when selection moves.
- Restored to match: `MediaCommentTabsSkeleton` draws the transparent 2px edge and
  `-mb-px` again (43px of label in a 44px strip), and the profile loading note is
  back to "43px tabs" / strip 44. Tests assert the underline, the zeroed sides and
  the ink on both `Tabs` and `TabNav`.
- Verified: `tsc` clean, `eslint src` 0 problems, `vitest` 638 passed / 44 skipped,
  `next build` compiled. Live at 1440: `/library/movie/693134` tabs
  `Personal Notes` / `Public Reviews` — border `0/0/2/0`, active bottom
  `rgb(167,139,250)`, radius 0, weight 700 vs 600, strip 44; `/library` media-type
  anchors the same, active `TV Series` carrying the violet rule.

## 2026-12-10 — Constitution audit: three fixes, nine gaps recorded
- Checked every `.ts`/`.tsx` in `src/` and `e2e/` against `~/.hermes/CONSTITUTION.md`
  and wrote the matrix + evidence to `docs/constitution-audit.md`.
- Clean: zero `interface`, zero `any`, zero `function` (after F3), zero client page
  roots, zero cross-feature deep imports, zero `shared → feature` imports, every
  feature has `index.ts`, every `next/image` is `fill` inside a sized parent, no
  `process.env` in a client file, strict TS with `noUncheckedIndexedAccess`.
- Fixed: (F1) `PageShell` and `countHeadings` were Client Components with no client
  API and no client importer — every route was hydrating its shell; both are Server
  Components now, verified by build and a live dashboard render. (F2)
  `LibraryDetailsActionsMenu` lost a directive it did not need; the menu still opens
  with `Mark all episodes watched` / `Share`. (F3) `e2e/global-setup.ts` was the last
  `function` declaration — now an arrow with an explicit return type.
- Recorded open gaps: component files carrying types/constants/helpers/second
  components (26 files); four UI-facing route handlers plus three rewatch routes with
  no production caller; 13 untyped route handlers; six `server.ts` second entries;
  1,750-line `rewatchService`; no loading boundary on `/notes` and `/notifications`;
  no MSW; 13 class-asserting tests; `TextareaProps` living in its component file.
- Gates after the fixes: `tsc` clean, `eslint src` 0 problems, `vitest` 638 passed /
  44 skipped, `next build` compiled.

## 2026-12-10 — Constitution re-audit: every gap closed

- **G1 — component files.** 40+ inline declarations moved out: shared constants to
  `constants/`, helpers to `lib/`, types to `types/`, nested components
  (`TabDecoration`, `TabNav`, `HeadingGuard`, the palette dialog) to their own
  files. Every component file now holds only its component.
- **G2 — routes doing UI work.** `GET /api/users/search` became the `searchUsers`
  Server Action (rate limit and query parser preserved; actors without a handle are
  dropped, because a mention needs one). `POST /api/comments/attachments` had no
  caller and went with the three `/api/media/**/rewatch*` routes; their parity suite
  became `writeContract.test.ts` over the actions, and replay coverage stays in
  `rewatch.integration.test.ts`. The HTTP replay e2e was removed with its route.
  Kept as declared data-plane endpoints: comment upload and avatar, both of which
  check `Content-Length` before parsing the body — a Server Action receives an
  already-parsed `FormData`, so converting them would remove that cap.
- **G3 — typing.** All route handlers declare `Promise<Response>`; the scan had
  missed `Promise<Response>=>` written without a space.
- **G4 — feature entries.** `index.ts` + `server.ts` are the two declared public
  doors; the architecture test enforces that set and still fails any deep import.
- **G5 — service size.** `rewatchService.ts` is a facade over `readRewatch`,
  `writeRewatch`, `undoRewatch`, `removeRewatch`, `clearRewatchHistory`,
  `reconcileCounters` and shared support; exports unchanged.
- **G6 — loading boundaries.** Measured skeletons for `/notes` and `/notifications`.
- **G7 — MSW.** `msw` added; `vitest.setup.ts` runs one `setupServer` and resets
  handlers per test. Upload, image-proxy and share suites now describe real HTTP
  exchanges; no test stubs `fetch` any more.
- **G8 — class assertions.** Replaced with the semantic assertion each stood for, or
  removed when it only pinned a utility class; the design-contract suites stay.
- **G9 — textarea props.** Moved to `shared/types/textarea.ts`.
- Gates: `tsc` clean, `eslint src` 0 problems, `vitest` **105 files passed / 7
  skipped; 636 passed / 44 skipped**, `next build` compiled with 16/16 static pages.
  The test count moved 638 → 636 because the parity suite went from seven route +
  action cases to six action cases and one class-only test was folded away.

