import { env } from '@/infra/env';
import { NextResponse } from 'next/server';
import { hash } from 'bcryptjs';
import { prisma } from '@/infra/db/prisma';
import { tmdbFetch } from '@/infra/tmdb/client';
import { mapTrendingMovies } from '@/modules/movie/mappers/mapTrendingMovies';
import type { TrendingMovieRaw } from '@/modules/movie/types/trending';
import { mapTrendingShows } from '@/modules/show/mappers/mapTrendingShows';
import type { TrendingShowRaw } from '@/modules/show/types/trendingShow';
import { MovieTrackingStatus, ShowTrackingStatus } from '../../../../generated/prisma/enums';
import { addMovie } from '@/modules/movie/actions/addMovie';
import { addShow } from '@/modules/show/actions/addShow';
import { revalidatePath } from 'next/cache';
import { acquireAdvisoryLock } from '@/infra/db/advisoryLock';
import { getErrorMessage } from '@/shared/lib/errors';
import { logError } from '@/infra/logging/logger';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

/** Stable int32 shared by every reset attempt; nothing else in the app uses it. */
const RESET_DEMO_LOCK_KEY = 727_214;

const MAX_MOVIES = 5;
const MAX_SHOWS = 5;
/** Sample reviews per seeded title, so the feed is never empty on arrival. */
const COMMENTS_PER_TITLE = 2;
const DEMO_USERNAME = 'guest';

const SAMPLE_REVIEWS = [
  'Watched this twice and the second pass was better. The pacing in the middle act is doing a lot of quiet work.',
  'Gorgeous to look at, and it earns its ending without explaining itself to death.',
  'Not perfect, but the performances carry it. Worth the two hours.',
  'The kind of thing I will still be thinking about next week. Watch it with the sound up.',
  'Slower than I expected in the best way. Give it your full attention.',
] as const;

const MOVIE_STATUSES = [
  MovieTrackingStatus.PLAN_TO_WATCH,
  MovieTrackingStatus.WATCHING,
  MovieTrackingStatus.COMPLETED,
] as const;

const SHOW_STATUSES = [
  ShowTrackingStatus.PLAN_TO_WATCH,
  ShowTrackingStatus.WATCHING,
  ShowTrackingStatus.COMPLETED,
  ShowTrackingStatus.DROPPED,
] as const;

const randomFrom = <T,>(arr: readonly T[]): T => {
  const value = arr[Math.floor(Math.random() * arr.length)];
  if (value === undefined) throw new Error('[reset-demo] randomFrom called with an empty list');
  return value;
};

const shuffle = <T,>(arr: readonly T[]): T[] => {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const left = copy[i];
    const right = copy[j];
    if (left !== undefined && right !== undefined) {
      copy[i] = right;
      copy[j] = left;
    }
  }
  return copy;
};

const pickReviews = (count: number): string[] => shuffle(SAMPLE_REVIEWS).slice(0, count);

/**
 * Wipes the demo user's library and replaces it with this week's trending
 * titles plus a few sample reviews. Scoped entirely by `userId`: every other
 * account on the database is untouched, which is what lets the demo share one
 * deployment without a second database.
 */
export const GET = async (request: Request) => {
  const expected = `Bearer ${env.cronSecret}`;
  const received = request.headers.get('authorization');

  if (!env.cronSecret || received !== expected) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  if (!env.hasTmdbToken) {
    return NextResponse.json({ ok: false, error: 'TMDB_ACCESS_TOKEN is not set' }, { status: 500 });
  }

  // Two resets must never interleave: the second wipe would run against a
  // half-seeded library, and the counters would describe neither run. The lock
  // is engine-wide, so a second Vercel instance sees it too.
  const lock = await acquireAdvisoryLock(RESET_DEMO_LOCK_KEY).catch(() => null);

  if (!lock) {
    return NextResponse.json(
      { ok: false, error: 'A demo reset is already running.' },
      { status: 409 },
    );
  }

  try {
    // 1. Fetch trending FIRST with the single server token (no session in cron),
    // so a TMDB failure doesn't wipe the demo user's library.
    const [movieRes, showRes] = await Promise.all([
      tmdbFetch<{ results: TrendingMovieRaw[] }>('trending/movie/week'),
      tmdbFetch<{ results: TrendingShowRaw[] }>('trending/tv/week'),
    ]);

    const movies = shuffle(mapTrendingMovies(movieRes.results, new Map())).slice(0, MAX_MOVIES);
    const shows = shuffle(mapTrendingShows(showRes.results, new Map())).slice(0, MAX_SHOWS);

    // 2. Provision the demo account as a normal password user. The hash is
    // recomputed on every run so a rotated DEMO_USER_PASSWORD takes effect
    // without a redeploy of the seeded row.
    //
    // The handle is assigned only when the row has none: `username` is unique,
    // and a hard update would fail the entire reset (and leave the library
    // wiped) on a deployment where someone already owns `guest`.
    const passwordHash = await hash(env.demoUserPassword, 10);
    const existingDemoUser = await prisma.user.findUnique({
      where: { email: env.demoUserEmail },
      select: { id: true, username: true },
    });

    const demoUser = existingDemoUser
      ? await prisma.user.update({
          where: { id: existingDemoUser.id },
          data: {
            passwordHash,
            ...(existingDemoUser.username ? {} : { username: DEMO_USERNAME }),
          },
          select: { id: true },
        })
      : await prisma.user.create({
          data: {
            email: env.demoUserEmail,
            name: 'Guest',
            username: DEMO_USERNAME,
            passwordHash,
          },
          select: { id: true },
        });

    // 3. Wipe ONLY the demo user's library and reviews (cascades seasons,
    // episodes, tracking, attachments, mentions and notifications).
    await prisma.show.deleteMany({ where: { userId: demoUser.id } });
    await prisma.movie.deleteMany({ where: { userId: demoUser.id } });
    await prisma.comment.deleteMany({ where: { userId: demoUser.id } });

    // 4. Seed movies (best-effort per title, failures collected into the response)
    const movieFailures: string[] = [];
    const seededMovies: Array<{ tmdbId: number; name: string }> = [];
    for (const movie of movies) {
      const status = randomFrom(MOVIE_STATUSES);
      try {
        await addMovie(movie.id, status, { userId: demoUser.id });
        seededMovies.push({ tmdbId: movie.id, name: movie.name });
      } catch (error) {
        movieFailures.push(`${movie.name}: ${getErrorMessage(error)}`);
      }
    }

    // 5. Seed shows
    const showFailures: string[] = [];
    const seededShows: Array<{ tmdbId: number; name: string }> = [];
    for (const show of shows) {
      const status = randomFrom(SHOW_STATUSES);
      try {
        await addShow(show.id, status, { userId: demoUser.id });
        seededShows.push({ tmdbId: show.id, name: show.name });
      } catch (error) {
        showFailures.push(`${show.name}: ${getErrorMessage(error)}`);
      }
    }

    // 6. Sample reviews on the seeded titles, so the feed has something to read.
    const reviewed = [
      ...seededMovies.map((movie) => ({ mediaType: 'MOVIE' as const, tmdbId: movie.tmdbId })),
      ...seededShows.map((show) => ({ mediaType: 'SHOW' as const, tmdbId: show.tmdbId })),
    ];

    const reviewRows = reviewed.flatMap((media) =>
      pickReviews(COMMENTS_PER_TITLE).map((content) => ({
        userId: demoUser.id,
        mediaType: media.mediaType,
        tmdbId: media.tmdbId,
        content,
      })),
    );

    if (reviewRows.length > 0) {
      await prisma.comment.createMany({ data: reviewRows });
    }

    revalidatePath('/');
    revalidatePath('/library');
    revalidatePath('/search');

    return NextResponse.json({
      ok: movieFailures.length === 0 && showFailures.length === 0,
      message: 'Demo library reset and seeded successfully.',
      movies: seededMovies.length,
      shows: seededShows.length,
      comments: reviewRows.length,
      movieFailures,
      showFailures,
    });
  } catch (error) {
    logError({ event: 'demo.reset', route: '/api/reset-demo', error });
    return NextResponse.json(
      { ok: false, error: 'Reset failed', message: getErrorMessage(error) },
      { status: 500 },
    );
  } finally {
    // Released even when a seed failed, so the next scheduled run is not locked
    // out until the connection times out.
    await lock.release().catch(() => undefined);
  }
};
