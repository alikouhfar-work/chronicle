---
name: chronicle-frontend
description: Use when working on chronicle movie/TV tracker at Desktop/Projects/Personal/chronicle. Covers Next.js App Router, Prisma Postgres, TMDB discovery, NextAuth, show/movie/episode tracking, library/dashboard/person pages, Tailwind PWA. Use ONLY for this frontend project.
---

# Chronicle Frontend

Skill for the Chronicle personal movie and TV show tracker.
Project root: `Desktop/Projects/Personal/chronicle`

## When to use me

Use this when the task touches:
- `src/app`, `src/features/`, `src/infra/`, `src/shared/`, `prisma/`
- dashboard, library, show/movie/episode tracking, TMDB search/trending/person, auth
- Next.js build/dev, Prisma migrations/seed, Docker Postgres, Vitest

Do NOT use for unrelated projects under `Desktop/Projects/`.

## Stack

- Next.js `16.3.8` App Router + React `19.2.4` + TypeScript strict (`bundler` resolution)
- Tailwind CSS `4` (`@tailwindcss/postcss`), `prettier-plugin-tailwindcss`, `clsx`
- Package manager: npm (README also shows `bun install` as alternative) — scripts are `npm run ...`
- Prisma `7.9.1` + `@prisma/adapter-pg` + `pg`, Postgres `17.5` via Docker
- Data source: TMDB API v3 server-side only via single shared `TMDB_ACCESS_TOKEN` (`src/infra/tmdb/client.ts` `tmdbFetch`), `next/image` remote pattern `image.tmdb.org/t/p/**`. No per-user tokens.
- Auth: `next-auth@5.0.0-beta` + `@auth/prisma-adapter`, Google + Credentials (email/password `bcryptjs`) + guest
- UI: `@tabler/icons-react`, `react-hot-toast`, `date-fns`, PWA (`manifest.ts` + install prompt)
- Testing: Vitest `5` + Testing Library + jsdom, tests live as `src/**/*.test.{ts,tsx}`
- Path alias: `@/*` -> `./src/*`
- Generated Prisma client: `generated/prisma/` — never hand-edit

## Commands (run from project root)

```bash
npm run dev                # next dev -> http://localhost:3000
npm run build              # next build (output: standalone)
npm start                  # next start (use npm run start)
npm run lint               # eslint
npm test                   # vitest run (once)
npm run test:watch         # vitest watch
npm run design:sheets      # regenerate design-system/index.html + tokens.json from @theme
npm run design:audit       # audit every route's h1 count, title size, rhythm, back link (needs a running server)

npx prisma migrate dev     # local migration (prisma.config.ts picks URL by PRISMA_TARGET)
npx prisma db seed         # runs tsx prisma/seed.ts — clears DB, seeds trending TMDB titles
docker compose up -d       # postgres chronicle-db on host 5434 (container 5432)
docker compose logs -f app # only if app service is uncommented
```

DB URL pattern (see `.env.development`):
`DATABASE_URL=postgresql://admin:<password>@localhost:5434/chronicle`
`DEMO_DATABASE_URL=postgresql://admin:<password>@localhost:5434/chronicle_demo`

## Project map

```
src/app/(main)/(dashboard)/  # dashboard page (watch stats, up-next, trending, upcoming)
src/app/(main)/library/      # library list + [...slug] details (seasons, cast, similar, activity log)
src/app/(main)/search/       # TMDB-backed search page
src/app/(main)/person/[id]/  # person details + filmography
src/app/login/ signup/       # auth pages (signIn -> /login)
src/app/api/auth/[...nextauth]/  # NextAuth handlers
src/app/api/reset-demo/     # demo reseed endpoint (cron via .github/workflows/reset-demo.yml)
src/proxy.ts                # auth-only route guard (no token gate)
src/features/dashboard/      # watch-stats header (components/, types/)
src/features/credit/        # TMDB cast/crew types + the credits mapper
src/features/genre/         # genre dictionary read (server) + genre types
src/features/person/        # person details + combined-credits (queries, mappers, components)
src/features/search/        # catalogue search, title details, palette entries
src/features/episode-season/ # services getUpNext|UpcomingEpisodes, getTrackedEpisode, findTrackedEpisode, getEpisodeDetails; actions toggleEpisodeWatched, markSeasonWatched
src/features/library/        # library cards/filters/details (server-owned media-type switch), actions/addMediaToLibrary (domain op) + addMediaAction (server action wrapper)
src/features/media/          # shared entities, queries/fetchTrendingRaw|fetchSimilarRaw|fetchCredits|attachTrackedFlags|tmdbKind, mappers/mediaMappers, tracking.ts
src/features/movie/          # services/getTracked*|Upcoming, queries/getTrending|Similar|Credits, actions/add|delete|updateStatus|addLog
src/features/show/           # services/getTrackedShow(s)|getTrackedShowsLookup|getSyncedTrackedShow|syncStaleTrackedShows, queries/getTrending|Similar|Credits, actions/add|sync|markShowWatched|delete|updateStatus
src/features/auth/           # LoginForm, SignupForm
src/features/comments/       # MentionComposerTextarea, MediaCommentTabs (personal/public tabs), PublicReviewsPanel (owner edit/delete), services/{getCommentById,getCommentViewer,listComments,resolveMentionUsers,getUserMediaName} + actions/create|update|delete (ownership-checked; delete is permanent — row, attachments and storage objects go, notifications cascade — mentions re-derived on edit), constants.ts, lib/mentions (server extraction regex)
src/features/notes/          # private per-media notes: services/listNotes + isMediaInUserLibrary, actions/create|update|delete (soft-delete), components/PersonalNotesPanel|NoteComposer|RatingControl
src/features/notifications/  # services/listNotifications|getUnreadCount|attachNotificationHrefs (recipient-scoped), lib/notificationHrefs (pure deep-link builders), actions/markNotificationRead|markAllNotificationsRead, components/NotificationBell (header badge + popover deep-links)
src/features/rewatch/        # actions (thin) -> services/rewatchService (record/remove counts, cascade rules, derived season counts), components/RewatchButton|RewatchHistoryButton|RewatchHistoryModal|WatchActionModal (episode/season/show/movie rewatch-unwatch dialog), lib/seasonRewatch (Task 13 rule), lib/mediaType
src/features/user/           # services/getProfileSummary (DB), actions/updateUsername|ensureUsername, components/UsernameForm
src/infra/db/prisma.ts       # singleton PrismaClient via PrismaPg (PRISMA_TARGET personal|demo)
src/infra/auth/auth.ts       # NextAuth config (google/credentials/guest, PrismaAdapter, jwt)
src/infra/tmdb/client.ts     # tmdbFetch (single server token, retry 3x, backoff, GET dedupe, 24h cache)
src/infra/tmdb/forUser.ts    # requireUserId + tmdbFetchForUser alias (delegates to tmdbFetch, no per-user token)
src/infra/tmdb/images.ts     # image URL helpers (TMDB_IMAGE_BASE_URL)
src/shared/lib/             # formatMinutes, getDaysUntilAirDate, errors, validate, navigation, toast (custom AppToast helpers), revalidate
src/shared/ui/ hooks/ types/ # shared UI incl. AppToast, server-safe Header + client HeaderNav/HeaderActions, Footer nav leaf; hooks useQueryString/useServerAction/usePrefersReducedMotion; lib/computeWatchStats
prisma/schema.prisma        # Show, Movie, Season, Episode, Genre, Show/Movie/EpisodeTracking, User/Account/Session
                             # Show/Movie: @@unique([userId, tmdbId]); Season: @@unique([showId, seasonNumber]) + @@index([tmdbId]); Episode: @@unique([seasonId, episodeNumber]) + @@index([tmdbId]) — Season/Episode tmdbId is NOT globally unique (multi-user)
prisma/seed.ts              # trending seed with randomized tracking statuses
generated/prisma/           # generated client — never hand-edit
```

## Documentation is part of done

Every change is documented, not just committed:

1. **`docs/implementation-log.md`** — append a dated entry for every work package or fix: what changed, why, migrations, verification, commit hash. An undocumented change counts as unfinished.
2. **`docs/remediation-plan.md`** — keep package status current and record product decisions (D1–D4) in its Decisions table.
3. **`docs/gap-analysis.md`** — mark fixed findings with the fix + commit; add new gaps with severity and `file:line` evidence.
4. **`SKILL.md`** — update contracts when behaviour or invariants move (schema, UI states, storage, rewatch rules).

Entry format: `## YYYY-MM-DD — WP-XX · Title (commit abc1234)` then `Change` / `Migration` / `Verified` / `Notes` bullets.

## Conventions

```
src/features/<domain>/
  services/     # DB reads only ('server-only' or 'use server')
  queries/      # external API reads only (tmdbFetch)
  actions/      # writes ('use server')
  components/   # ui; 'use client' only on interactive leaves
  mappers/ lib/ utils/
  types/        # type-only files — no runtime code
  constants.ts  # runtime constants (limits, maps)
```

- Module layout: `src/features/<domain>/{services/,queries/,actions/,components/,mappers/,lib/,types/,utils/,constants.ts,index.ts}`. Keep domain logic inside its module; shared code only in `src/shared/`.
- Reads split by source (strict): **database reads go in `services/`** (`'server-only'`), **external API reads go in `queries/`** (TMDB). Writes go in `actions/` (server actions). A composite read (external + enrichment) lives in `queries/` and calls the `services/` lookup. TMDB mapping lives in `mappers/` (pure, unit-tested with `*.test.ts` next to source).
- `services/` is the DB layer for every module (not just `rewatch/`). It also holds the thin-action→fat-service split. Types live in `types/` as type-only files (`import type` only, **zero runtime code**) — runtime constants go to `<module>/constants.ts` or `lib/`. `src/architecture.test.ts` enforces all of this.
- Naming: PascalCase files for components (`LibraryDetailsShowWatchToggle.tsx`), camelCase for every other module (Next reserves lowercase names such as `page.tsx`/`route.ts`), no kebab-case. One exported function per `services/`/`queries/`/`actions/` file, named after the file; verb-first (`getX`, `listX`, `fetchX`, `markX`, `syncX`, `attachX`, `clearX`) and named for what it does, never a positional boolean (`markShowWatched(showId)`, not `setShowWatched(showId, true)`). Props/types are suffixed by role (`XProps`, `XParams`, `XResult`, `XResponse`, `XView`); booleans read as `is/has/can/should` or a plain state adjective. Domain vocabulary is `movie` / `show` / `season` / `episode` / `notes` / `comments` (reviews are comments in the UI); `'tv'` survives only as the TMDB path segment and the `/library/tv/...` route.
- Comments: server re-extracts mentions with the strict regex (`comments/lib/mentions.ts`); client `mentionIds` is hint-only. Rendered content is JSX-escaped, never raw HTML. Editing a comment re-derives mentions and reconciles `CommentMention`/`Notification` rows in one transaction, so editing a handle out of the text stops the ping. Only the author sees edit/delete controls (`updateComment`/`deleteComment` also enforce ownership server-side). One `Notification` per (recipient, comment) in the same transaction, `@@unique([recipientId, commentId])`, with a `mediaType/tmdbId/mediaTitle` snapshot; self-mentions create none.
- Watch dialogs: any media item already watched (count >= 1 or completed status) opens `WatchActionModal` (episode/season/show/movie) with Rewatch/Unwatch; untouched media is watched on one click. **An episode asks about its season first**: when the earlier aired episodes are in the opposite state, the click opens `EpisodeWatchScopeDialog` — "mark the earlier episodes too?" (they are unwatched) or "rewatch the earlier episodes too?" (they were watched) — with a just-this-episode option; a premiere, or a season already in step, still logs in one click. Both answers are one call, `addEpisodeRangeRewatch(episodeId, 'watch' | 'rewatch')`, which writes a single rewatch group parented to the clicked episode (`recordEpisodeRangeRewatch`), so the batch is one undo unit and the scope is resolved against the database, not just the client counts. **There is no show-level or season-level rewatch control**: viewing is tracked per episode, so the show and season `Watch (n)` buttons were removed; the season header's only watch action is a 32px `IconChecks` bulk write, replaced by a `Watched` label once done, and the show-wide bulk write stays a row inside the title's actions menu (`shared/ui/Dropdown`), labelled "Mark all episodes watched". A watched show/season renders a `StatusBadge`, not a second button that opens the same dialog. Unwatch uses `unwatchMedia` → `clearEpisode|Season|Show|MovieWatchHistory` (clears logs + watched flags, keeps tracking rows so ratings survive; a completed movie drops back to Plan to Watch) — never re-implement unwatch with `markShowWatched`/`markSeasonWatched` (they only ever add watches).
- Season rewatch counts are DERIVED (`rewatch/lib/seasonRewatch.ts`): every episode ≥ 4 watches AND at least 2 episodes ≥ 5, then `max(1, lowest - 3)`. Every episode-watch write calls `syncSeasonRewatchCount`; migration `20261104130000_season_rewatch_rule` reconciled old values. Rewatch logs carry `group_id` (migration `20261105090000_rewatch_group_id`): a season/show rewatch writes one group, standalone logs are their own group, and deleting a batch parent deletes `where groupId` — never by timestamp, which merged batches written in the same millisecond. A season row inside a show batch is a child: deleting it removes only that row.
- Pages (`src/shared/ui/PageShell.tsx`): every route renders through `PageShell` (signed-in) or `AuthShell` (signed-out). The shell owns the page's ONLY `h1`, the title rank (`--text-page` 24→30px, `--text-hero` 36→48px dashboard-only), the vertical rhythm (`space-y-6`/`md:space-y-8`) and `animate-fade-in`; it does NOT own horizontal padding or max width (that is `(main)/layout.tsx`). `/person/[id]` is the only route that delegates one hop (`PersonDetails` renders the shell). Three routes pass `ownsHeading` because the heading is a composed surface: the dashboard hero, the public profile rail, and a library title's `LibraryDetailsHeader` (poster + title + meta + controls in one card — the name sits beside the artwork, not in a title block above it). Guarded by `src/pageContract.test.ts` (7 static rules, one of which throws at render if a body contains an `h1`) and `npm run design:audit` (live DOM: h1 count, computed title size, first-gap px at 1440/390, back target, overflow — exits 1 on a violation). Back links must name the real parent via `src/shared/lib/pageBackLink.ts`; a bare "Back" fails the contract.
- Design system (`docs/design-system.md` is the contract; `docs/design-audit.md` is the 2026-11-06 measurement record): `src/app/globals.css` `@theme` carries two layers — primitives (raw values) and semantics (`surface`/`surface-raised`/`surface-sunken`/`surface-strong`/`surface-soft`/`surface-soft-hover`, `ink`/`ink-secondary`/`ink-muted`/`ink-subtle`/`ink-disabled`, `line`/`line-strong`/`line-control`, `accent`/`accent-bright`/`accent-ink`/`accent-tint`/`accent-soft`/`accent-strong`/`accent-line`/`on-accent`, `selected`/`on-selected`, `scrim-soft`/`scrim`/`scrim-strong`, `success|warning|danger|info|rating`, `focus`) plus `text-micro` (11px, the only sub-12px size), `leading-heading|body`, `tracking-display|compact|label`, `rounded-xs|control|card|pill`, semantic spacing gutters (`spacing-gutter|stack|inset`), control heights (`size-control-sm|control|lg` = 32/40/44px), four shadows (`card|panel|popover|glow`) and motion tokens. Components use semantics only; `src/design.test.ts` is 9 guardrails and fails on a raw palette family, raw hex, an arbitrary `text-[Npx]`, an off-scale radius, a removed focus ring, a raw `black`/`white` fill, a Tailwind shadow step, a removed `primary`/`secondary` alias, or a control bounded by `border-line` instead of `border-line-control`. Contrast is measured and split by role: lowest body text 6.06:1, `on-accent` on `accent` 5.70:1, control borders 3.68:1 on canvas / **3.19:1 on `surface-raised`** (the binding number, because that is where popover controls sit); `line` is a decorative hairline and exempt from 1.4.11. `bg-selected`+`text-on-selected` is the one near-white control state; the `scrim` ramp is for pixels you do not control (poster badges), never a fill on a known surface. `.glass-card`/`.glass-panel` already include `shadow-card`/`shadow-panel` — the unlayered class beats the utilities layer, so a `shadow-*` utility beside them is dead (measured, and true at 23 sites before the pass). One glass language (`.glass-panel` page-level, `.glass-card` content, `.glass-card-interactive` clickable) — no legacy alias layer. `:focus-visible` gets a 2px `--color-focus` outline globally, `color-scheme: dark` is set, and a `prefers-reduced-motion` block disables transforms/animations. The visual sheets are generated, never hand-kept: `npm run design:sheets` → `design-system/index.html` + `design-system/tokens.json` (DTCG), and `src/designSheets.test.ts` fails when the output is stale against `@theme`.
- UI states: empty lists use `shared/ui/EmptyState` (dashed glass card, violet icon tile, title + one-line explanation, optional action, `compact` inside popovers) — never a bespoke empty div. Failures use `shared/ui/ErrorState` (product copy, retry, back link, optional `error.digest`); stack traces and diagnostics stay in the console via the boundary's `useEffect`, never on screen. Loading uses `shared/ui/Skeleton`; every data route has a `loading.tsx` (dashboard, library, library details, person, title details, episode, settings/profile). **Shared shapes**: `shared/ui/Tabs` is the only tab strip (underline on a hairline, WAI-ARIA roving tabindex; `TabNav` is the same strip rendered as links with `aria-current`) — the profile shelf, the library's media switch, the follow-graph pages and the follow drawer all use it; `shared/ui/StatusBadge` the only status chip (`rounded-xs` + soft fill + dot); `shared/ui/StatusChange` the only state switcher (32px segmented bar in a hairline frame — the title's tracking states *and* the library's five status filters); `shared/ui/Dropdown` the only menu (trigger + `surface-raised` panel, keyboard built in) and `shared/ui/BackButton` the only way back — none of them is a pill, and a new tab strip, status chip, state switcher, menu or back link must reuse them rather than redraw one. Destructive confirmations all use `shared/ui/ConfirmDialog` (icon tile, question, ruled footer, one filled-danger confirm); a bespoke confirm dialog is what produced two different confirmations in the first place.
- Bell: badge capped at `9+` (`aria-live="polite"`), polls on mount/navigation/interval; deep links carry `#comment-<id>` + `?mention=unavailable` for deleted comments (dismissible notice in `PublicReviewsPanel`).
- Media detail pages render ONE tabbed component (`MediaCommentTabs`): Personal Notes (rating + private note list/composer) and Public Reviews. There is no separate notes block above it, and episode cards carry no duplicate "open discussion"/"edit review" buttons — the card itself is the link.
- Server vs client: pages/layouts are Server Components and own primary data loading; `"use client"` belongs on interactive leaves (inputs, dropdowns, modals, toggles). Chrome is split: `Header` is server with `HeaderNav`/`HeaderActions` client leaves, `Footer` is the client nav leaf. The only client-owned data fetch left is `PublicReviewsPanel` pagination — its first page is server-rendered via `initialReviews`. Prisma + TMDB token access are server-only; `services/` files carry `import 'server-only'` (or `'use server'` when a client component calls them directly).
- Imports: use `@/` alias (`@/modules/movie/queries`, `@/infra/db/prisma`). Never import from `generated/` by relative path confusion — canonical import is via `generated/prisma/client`.
- Styling: Tailwind classes + `clsx`; gradients per title via `getGradientForTitle`; skeletons for loading states (`*Skeleton.tsx`, `loading.tsx`).
- Images: always through `next/image` **with `unoptimized`** and the shared URL helper. `getTmdbImageUrl` returns `/api/images/<size>/<file>` when `NEXT_PUBLIC_TMDB_IMAGE_PROXY_URL` is set; that route (`app/api/images/[...path]/route.ts`, contract in `shared/lib/tmdbImagePath`) fetches the proxy server-side with a 20s deadline and immutable caching. Metadata/share text wrap it with `toAbsoluteUrl` (`shared/lib/absoluteUrl`). Next's optimizer is never used for remote artwork — it aborts upstream at a hardcoded 7s (measured 504s) and `design.test.ts` fails any `<Image src={…}>` without `unoptimized`.
- Errors: throw `ExternalServiceError` subclasses for TMDB (`TmdbApiError` with `retryable` on 429/5xx); shared `src/shared/lib/errors.ts`.
- Revalidation: mutate via server actions then `revalidatePath` (see `src/shared/lib/revalidate.ts`).

## Data model (prisma/schema.prisma)

- `User`: next-auth user + `passwordHash?`; has many `Show[]`, `Movie[]`. (Per-user TMDB token columns removed — single server token now.)
- `Show`: `@@unique([userId, tmdbId])`, seasons/genres/tracking; `Season`: `@@unique([showId, seasonNumber])`; `Episode`: `@@unique([seasonId, episodeNumber])`. All relations `onDelete: Cascade`.
- `Movie`: `@@unique([userId, tmdbId])`, genres/tracking.
- `Genre`: shared `tmdbId @unique`, M-N to shows/movies.
- `ShowTracking`: `PLAN_TO_WATCH/WATCHING/COMPLETED/DROPPED` + added/started/completedAt.
- `MovieTracking`: `PLAN_TO_WATCH/WATCHING/COMPLETED` + rating + added/started/completedAt (no notes column).
- `EpisodeTracking`: watched/watchedAt + rating per episode (no notes column).
- `MediaNote` (`media_notes`): private notes, many per `(user, mediaType, tmdbId)`, soft-deleted. Comments have **no** soft-delete state: `deleteComment` removes the row (cascading mentions/notifications/attachment rows) and deletes the objects best-effort, with the attachment sweep as backstop. Ratings live only on the tracking rows — `media/actions/setMediaRating` writes them and never touches notes. Legacy `MovieTracking.notes` / `EpisodeTracking.notes` were backfilled into `media_notes` and dropped (migration `20261104120000_media_notes`).
- `RewatchLog` (`rewatch_logs`): one row per logged watch, polymorphic by `media_type` + `media_id` **and** typed FKs (`show_id`/`season_id`/`episode_id`/`movie_id`) for cascades. A DB CHECK (`rewatch_logs_pointer_matches_media_type`, migration `20261104160000`) enforces that `media_id` equals the deepest typed id, that the branch matches `media_type`, and that parent ids are set (episode rows carry show+season, season rows carry show).
- Integrity constraints from `20261104160000_schema_integrity`: ratings CHECK 1-5 on both tracking tables, non-blank `content` on `comments`/`media_notes`, non-negative attachment `size_bytes` and positive dimensions. Prisma cannot express CHECKs — they live in the migration and must be re-added by hand in any future reset.
- Indexing: no per-column `userId` index on `Show`/`Movie` (the `@@unique([userId, tmdbId])` covers the prefix). `Episode(airDate, episodeNumber)` serves the upcoming/up-next scans (was a full seq scan). Cursor-paginated feeds index the tiebreak: `comments(media_type, tmdb_id, created_at, id)` and `notifications(recipient_id, is_read, created_at, id)` — both support a backward index scan, no sort.
- Denormalized counters: `rewatch_count` on Show/Season/Episode/Movie is derived from `rewatch_logs` (season via the Task 13 rule); progress uses stored episodes, not TMDB's `numberOfEpisodes`, because that snapshot drifts from the rows (3 shows currently disagree) and pushed the progress bar past 100%.
- Auth tables: `Account`, `Session`, `VerificationToken` (standard PrismaAdapter shape).
- Config: `prisma.config.ts` selects `DATABASE_URL` vs `DEMO_DATABASE_URL` by `PRISMA_TARGET=personal|demo`.
- Comment attachments: one `StorageProvider` (`src/infra/storage/types.ts`) with two backends — S3-compatible object storage when `S3_BUCKET` is set (`s3Storage.ts`, AWS/R2/MinIO/B2), local disk otherwise (`COMMENT_STORAGE_DIR`, default `.data/comment-uploads`, untracked + CWD-relative, dev only). Always resolve through `getCommentStorage()`; never reintroduce the removed `storage` singleton or presigned-upload stub. Uploads return `{key,url}` and are validated by content, not by the client: `/api/comments/upload` rejects on `Content-Length` before reading, enforces a hard streaming cap (`comments/lib/readCappedBody`), and derives the stored type/key from magic bytes (`comments/lib/sniffImageType` → JPEG/PNG/WebP only), always answering with `X-Content-Type-Options: nosniff`. The file route sets the same header. `createComment` and `/api/comments/attachments` only accept keys/URLs this deployment minted (`isCommentAttachmentKey` / `isCommentAttachmentUrl`), and derive the stored URL server-side. Migration drift: `20261030120000_public_reviews` was edited after apply, so `migrate dev` demands a reset — use `migrate deploy`. `chronicle_test` is mid-chain stale; prove migrations on a scratch DB first.
- Locked decisions (`docs/execution-plan.md` Phase 0): app AES-GCM tokens-only encryption, AWS S3, notes tables for episodes + movies with standalone rating, keep standalone rewatch counter, strict queries/actions layout.

## Critical flows

- Add to library: `library/services/addMedia.ts` (+ `addMediaAction`) -> `show/actions/addShow.ts` or `movie/actions/addMovie.ts` — fetches TMDB details, creates Show/Movie + Season/Episode rows + Tracking row (`PLAN_TO_WATCH` default).
- Show progress: `show/utils/getShowProgress.ts`, `shouldSyncShow.ts` decides TMDB re-sync (`lastSyncedAt`); `syncShow.ts` refreshes seasons/episodes.
- Episode tracking: `toggleEpisodeWatched.ts`, `setSeasonWatched.ts` -> `EpisodeTracking` + show status roll-up. Rating is separate (`media/actions/setMediaRating`).
- Movie tracking: `updateMovieTrackingStatus.ts`, `media/actions/setMediaRating`, `deleteMovieFromLibrary.ts` (cascade). Notes go through `notes/actions/*`, not the tracking rows.
- Discovery: search/trending/similar/credits/person via `tmdbFetch` / `tmdbFetchForUser` (both resolve the single server `TMDB_ACCESS_TOKEN`); mappers normalize TMDB shapes to app types.
- Auth: Google if `AUTH_GOOGLE_ID/SECRET` set; email/password via Credentials + bcrypt; guest via `GUEST_LOGIN_ENABLED=true` + shared `DEMO_USER_EMAIL` account. No onboarding token step — `proxy.ts` is auth-only.
- Demo reset: `GET /api/reset-demo` reseeds demo DB (cron Mon/Thu, see `.github/workflows/`).

## Env keys (see .env.development; secrets gitignored)

`DATABASE_URL, DATABASE_USER/PASSWORD/DB, DEMO_DATABASE_URL, PRISMA_TARGET=personal|demo, TMDB_BASE_URL, TMDB_IMAGE_BASE_URL, NEXT_PUBLIC_TMDB_IMAGE_BASE_URL, TMDB_ACCESS_TOKEN (single server token; DEMO_TMDB_TOKEN kept as legacy fallback), DEMO_USER_EMAIL, GUEST_LOGIN_ENABLED, AUTH_SECRET, AUTH_TRUST_HOST, AUTH_GOOGLE_ID/SECRET`

## Demo, social graph, spoiler reports, unified search (2026-11-20)

- **One database, one demo account.** `PRISMA_TARGET`, `DEMO_DATABASE_URL` and the
  password-less `guest` provider are gone. The demo is a normal password user
  (`DEMO_USER_EMAIL` / `DEMO_USER_PASSWORD`), and `DEMO_LOGIN_ENABLED` only decides
  whether `/login` arrives pre-filled. `POST /api/reset-demo` (Bearer `CRON_SECRET`,
  advisory lock 727214, 409 while held, GitHub cron `0 2 * * 1,4`) rebuilds only that
  user's library + sample reviews and re-hashes the password; it assigns the `guest`
  handle only when the row has none.
- **Spoiler reports reuse moderation.** `CommentReportReason.SPOILER` /
  `COMMENT_SPOILER_REPORT_REASON`; `comments/components/CommentSpoilerReportButton`
  writes the same `CommentReport` row with `reason: 'spoiler'` and retires itself
  optimistically. Never your own review; repeats are `alreadyReported`.
- **Follows are edges, not counters.** `follows` has `@@unique([followerId,
  followingId])` and a DB CHECK against self-follow; `toggleFollow` reads the edge to
  decide add-vs-delete. Library access is decided only by `canViewLibrary`
  (owner → always, `PUBLIC` → anyone, `FOLLOWERS` → a real edge, `PRIVATE` → nobody).
  `/user/[username]` is the profile page (renamed from `/u/[username]`; `next.config.ts`
  keeps a permanent `/u/:username` → `/user/:username` redirect for old links). It is
  the **split rail**: `ProfileSplitRail` puts `ProfileRail` in a sticky 296px column
  (avatar, `@handle`, join date, edit/view action, the four counted facts from
  `getProfileStats` — **gated on library access**, because the counts describe the shelf
  a refusal is protecting — and the graph counts), and the wide column carries
  `ProfileSpotlight` (the WATCHING-status pick from `getProfileSpotlight`, tall, with a
  designed empty state), the shelf (`ProfileLibraryTabs` = underline tabs +
  `ProfileLibrarySortSelect` over `lib/sortProfileLibrary`) and `ProfileActivity`
  (`getProfileActivity` → `lib/profileActivity`: real `EpisodeTracking.watchedAt` +
  `MovieTracking.completedAt`, same-day same-show batches collapsed into one event).
  The rail shows **`@handle`, not the display name** — `PageShell`'s `h1` above already
  states the name, and repeating it 100px lower is the duplicate-label defect the
  rebuild removed. The owner sees `ProfileVisibilityForm` in its `segmented` variant.
  **The follow lists are their own routes** — `/user/[username]/followers|following`
  (`ProfileGraphPage`) — because two full lists under the shelf doubled the page and let
  the same people disagree in two places; a `#fragment` was never viable (a cross-page
  hash into a `force-dynamic` route is applied before the content streams, and the old
  `#followers` anchors were removed for that reason). Paths come from
  `lib/profileGraph` so the rail and the routes cannot drift.
  Profile settings (`/settings/profile`) is the **Document** layout: one reading
  column, a masthead (portrait, name, meta) over four numbered rows — handle,
  visibility, followers & following, session. There is no sticky index.
  `getProfileSummary` returns the already-mapped app visibility value plus `createdAt`
  for the join chip, `getProfileSignIn` returns the adapter's OAuth providers plus
  `hasPassword` (the session card states how the account signs in — an OAuth account
  has no password and the page must not pretend otherwise), and the portrait is set
  through `POST /api/profile/avatar` (multipart, ≤4MB, magic-byte sniffed, key
  `avatars/<userId>/<ts>-<rand>.<ext>`; local disk is served by
  `/api/profile/avatar/[userId]/[file]`). `DELETE` clears it back to the monogram.
  **The portrait is the control**: no free-standing "Change photo" button — the image
  dims on hover/focus with a camera glyph and a corner badge, and tapping it opens a
  two-item menu (upload / remove). A chosen file opens the 1:1 crop
  (`ProfileSettingsAvatarCrop`: drag to pan, slider to zoom, 512px JPEG out) before
  anything is posted; the crop is portalled to `document.body` and centred on the
  viewport (the page's `animate-fade-in` article would otherwise become the containing
  block for its `fixed` box). Removal goes through the shared `ConfirmDialog`.
- **Page width is declared once.** `(main)/layout.tsx` owns
  `mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8` and the header's inner row
  repeats that gutter; pages inside it declare no `mx-auto`, `w-full` or
  `max-w-*` of their own. A new page that adds one double-pads inside the
  container.
- **Unified search is composed in the app layer.** `app/(main)/search/_components/
  SearchResults.tsx` calls `searchMedia` + `searchPeople` (discovery) and
  `searchUsers` (user) in parallel — a discovery→user import is not in the
  architecture ratchet and must not be added. `SearchResult` cards need
  `isTracked` resolved (`TrackedSearchResult`).
- **Followed mentions are styled server-side.** `listComments` returns
  `followedHandles` (via `user/services/getFollowedHandles`), which threads through
  `InitialCommentPage` into chips (`CommentContent.followedHandles`,
  `data-followed`) and the `?q=` suggestion rows (`isFollowed`).

## Future / parked (come back later)

- TMDB scale-up (single token is fine into the hundreds of users; limit is ~40 req/s per IP, not per token): DB-backed TMDB response cache (ToS allows up to 6 months TTL), `append_to_response` to collapse season/credit fetches into detail calls, request queue for `addShow` bursts. Per-user BYO token override only if quota ever demands it.

## Design system: `Input` and the `/design-system` gallery (2026-12-08)

- **Every text field in the app is `shared/ui/Input`, and every textarea is
  `shared/ui/Textarea`.** Nine inputs and three textareas were converted in one pass;
  the only native controls left are the hidden `mentionIds`, the file input and the
  report-reason radios. A new text field must not hand-roll a box — the two legacy
  pills in `LibraryFilters` were exactly that. Both components render the same
  `.input-box` family, so a one-line and a many-line control cannot drift; `Textarea`
  takes only padding from `size` (a textarea cannot own a fixed height).
- **Do not put an `invalid`-related rule before the variant rules in `globals.css`.**
  `.input-box--default|raised|soft` and `.input-box--invalid` have identical
  specificity, so source order alone decides — declared first, the danger boundary
  lost and an invalid field measured neutral grey with the class and `aria-invalid`
  both present. `input.test.tsx` asserts the order; a class-name assertion does not
  catch this, only the computed border colour does.
- **`group` is a marker class, not an `@apply`able utility.** It must live in the
  component's className (`'input-box group'`); `@apply group` fails the build with
  "unknown utility class". The notes toolbar's suffix depends on it for
  `group-has-[input:not(:placeholder-shown)]:hidden`, so losing it silently broke the
  `/` hint's retirement.

- **The shared field is `src/shared/ui/Input.tsx`.** Props: `variant`
  (`default|raised|soft`), `size` (`sm|md|lg`), `prefix`, `suffix`, `invalid`,
  `className`/`style` (the box) and `inputClassName`/`inputStyle` (the native input),
  plus `ref`. Radius is `radius-control`; **never a pill**. The axes live in
  `src/shared/constants/input.ts` (arrays) and `src/shared/types/input.ts` (unions
  derived from them). A new variant needs a class in `Input`, an entry in the
  constants array, and a specimen — `showcase.test.tsx` compares the gallery's lists
  against the component's own constants, so a missed one fails the suite.
- **The box's defaults are in `@layer components`, not utilities.** Tailwind v4
  resolves two conflicting utilities by its own sort order, never by attribute order,
  so an appended `bg-accent-soft` lost to the box's `bg-surface-sunken` silently
  (measured: the override was in the class list and the pixel was unchanged). The
  `.input-box*` rules in `globals.css` are what make `className` work at all. Do not
  "tidy" them back into the component's class string.
- **`--size-control*` needs the `@utility h-control*` rules** in `globals.css`: v4's
  `--size-*` namespace feeds `size-*`, not `h-*`, so `h-control` emitted nothing
  before those three rules existed. Height never via `h-[40px]`.
- **`/design-system` is the living gallery** (`src/app/(main)/design-system/`, session-
  gated, `robots: noindex`): every shared primitive with all its variants, then the
  field's full surface, then the type/radius/control-height geometry. It is a route
  rather than a document because specimens import the real components — a component
  that stops compiling cannot leave a stale gallery. The token sheet
  (`design-system/index.html`) stays the palette/contrast artefact; the two do not
  duplicate each other.
- **A specimen that takes a callback must be a client leaf.** The route is a Server
  Component; passing `onClick` straight into a Client component throws "Event handlers
  cannot be passed to Client Component props" and drops the route to its error
  boundary **while every unit test passes** — `ShowcaseToast.tsx` is that leaf. This
  was found only by opening the page.
- **`ErrorState` takes `headingLevel`** (`'h1'` default). Its home is `error.tsx`, where
  its title is the page heading; embedded anywhere that already has one it must be
  `h2`, or the page ships two `h1`s (which is how `pageContract.test.ts` caught the
  gallery's first version).

## Do / Don't

- DO scope every Show/Movie query by `userId` (`@@unique([userId, tmdbId])`); never leak cross-user library rows.
- DO use `tmdbFetch` / `tmdbFetchForUser` for all catalogue reads (single server token, server-only).
- DO keep mappers pure and covered by colocated `*.test.ts`; run `npm test` after mapper/tracking changes.
- DO run `npx prisma migrate dev` + `npx prisma db seed` after schema changes; keep migrations in `prisma/migrations/`.
- DON'T edit `generated/`, `.next/`, `node_modules/`.
- DON'T commit `.env*` (only `.env.example` and `.env.vercel.example` are tracked — `.gitignore` un-ignores both); DON'T log the server TMDB token or plaintext passwords.
- DON'T call TMDB from client components — always through server queries/actions.

## Verification

- `npx tsc --noEmit` (strict, bundler resolution, `@/*` alias)
- `npm run lint`
- `npm test` (Vitest + jsdom, `src/**/*.test.{ts,tsx}`) — includes `src/architecture.test.ts` (types-only rule, services/queries split, no client pages, no Prisma in client components), `src/design.test.ts` (9 token guardrails), and `src/designSheets.test.ts` (fails when the generated sheets are stale against `@theme` — regenerate with `npm run design:sheets` before committing a token change), and `src/pageContract.test.ts` (every route renders through PageShell/AuthShell, no page renders its own `h1`, no page sets its own rhythm, only the dashboard is `variant="hero"`)
- `npm run build` — if it fails on `next/font/google` after a refactor, `rm -rf .next` and rebuild before suspecting the diff (stale Turbopack cache)
- For DB/auth changes: `docker compose up -d`, `npx prisma migrate dev`, `npx prisma db seed`, `npm run dev`, smoke-test login/guest -> search -> add show/movie -> toggle episode -> library filters -> dashboard stats.
- Integration suites (real Postgres): `createdb chronicle_rw_test` (name MUST end in `_test`), `DATABASE_URL=postgresql://…/chronicle_rw_test?schema=public npx prisma migrate deploy`, then the same URL with `INTEGRATION_DB=1 npx vitest run src/features/rewatch`. That flag switches Vitest to `fileParallelism: false, maxWorkers: 1` because the suites share one database and truncate between tests. `cascade.integration.test.ts` holds the two `it.fails` cases that reproduce the timestamp-identity cascade bug until WP-04 lands.
- CI (`.github/workflows/ci.yml`): tsc, lint, unit tests, `migrate deploy` on Postgres 17, `prisma migrate diff --from-config-datasource --to-schema --exit-code` (fails when a schema change has no migration), the integration suites, then the build with its documented advisory retry.
- Logging: `src/infra/logging/logger.ts` — `logError`/`logWarn`/`logInfo` emit one JSON line with `event`, `action`, `route`, optional `digest`, and a redacted `meta`/`error`. Never `console.error` directly; sensitive keys and bodies are filtered, messages truncated to 300 chars.
