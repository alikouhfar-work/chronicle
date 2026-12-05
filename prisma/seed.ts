import 'dotenv/config';
import { hash } from 'bcryptjs';
import { prisma } from '@/infra/db/prisma';
import { tmdbFetch } from '@/infra/tmdb/client';
import { mapTrendingMovies } from '@/features/movie/mappers/mapTrendingMovies';
import type { TrendingMovieRaw } from '@/features/movie/types/trending';
import { mapTrendingShows } from '@/features/show/mappers/mapTrendingShows';
import type { TrendingShowRaw } from '@/features/show/types/trendingShow';
import { MovieTrackingStatus, ShowTrackingStatus } from '../generated/prisma/enums';
import { addMovie } from '@/features/movie/actions/addMovie';
import { addShow } from '@/features/show/actions/addShow';

const MAX_MOVIES = 5;
const MAX_SHOWS = 5;
const SEED_EMAIL = process.env.SEED_USER_EMAIL ?? 'dev@chronicle.local';
const SEED_PASSWORD = process.env.SEED_USER_PASSWORD ?? 'chronicle-dev';
const SEED_USERNAME = 'dev';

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
  if (value === undefined) throw new Error('[seed] randomFrom called with an empty list');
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

const clearSeedUserLibrary = async (userId: string) => {
  await prisma.show.deleteMany({ where: { userId } });
  await prisma.movie.deleteMany({ where: { userId } });
  await prisma.comment.deleteMany({ where: { userId } });
};

const ensureSeedUser = async (): Promise<string> => {
  const passwordHash = await hash(SEED_PASSWORD, 10);
  const user = await prisma.user.upsert({
    where: { email: SEED_EMAIL },
    update: { passwordHash, username: SEED_USERNAME },
    create: {
      email: SEED_EMAIL,
      name: 'Dev',
      username: SEED_USERNAME,
      passwordHash,
    },
    select: { id: true },
  });
  return user.id;
};

const main = async () => {
  // The seed owns exactly one account's library. Everything else on the
  // database — the demo user, real accounts — is left alone.
  const userId = await ensureSeedUser();
  console.log(`[seed] seed user ready (${SEED_EMAIL})`);

  await clearSeedUserLibrary(userId);
  console.log('[seed] cleared the seed user library');

  // No session in a script: catalogue reads use the shared server token.
  const [movieRes, showRes] = await Promise.all([
    tmdbFetch<{ results: TrendingMovieRaw[] }>('trending/movie/week').catch(() => null),
    tmdbFetch<{ results: TrendingShowRaw[] }>('trending/tv/week').catch(() => null),
  ]);

  const movies = shuffle(mapTrendingMovies(movieRes?.results ?? [], new Map())).slice(0, MAX_MOVIES);
  const shows = shuffle(mapTrendingShows(showRes?.results ?? [], new Map())).slice(0, MAX_SHOWS);

  console.log(`[seed] fetched ${movies.length} movie(s), ${shows.length} show(s)`);

  for (const movie of movies) {
    const status = randomFrom(MOVIE_STATUSES);
    try {
      await addMovie(movie.id, status, { userId });
      console.log(`[seed] ✓ movie "${movie.name}" → ${status}`);
    } catch (error) {
      console.error(
        `[seed] ✗ movie "${movie.name}" (${movie.id}) failed:`,
        error instanceof Error ? error.message : error,
      );
    }
  }

  for (const show of shows) {
    const status = randomFrom(SHOW_STATUSES);
    try {
      await addShow(show.id, status, { userId });
      console.log(`[seed] ✓ show "${show.name}" → ${status}`);
    } catch (error) {
      console.error(
        `[seed] ✗ show "${show.name}" (${show.id}) failed:`,
        error instanceof Error ? error.message : error,
      );
    }
  }

  console.log('[seed] done');
};

main()
  .catch((e) => {
    console.error('[seed] failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
