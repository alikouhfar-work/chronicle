import type { Prisma } from '../../../../generated/prisma/client';

/**
 * The row shape `addMovie` returns: the created movie with tracking and genres.
 * Declared rather than inferred because inference collapses the nested include to
 * `any` (Article I.2), and because the early-return branch (an already-tracked movie
 * from `findUnique`) is a different type from the create branch.
 */
export type AddedMovie = Prisma.MovieGetPayload<{
  include: {
    tracking: true;
    genres: true;
  };
}>;

/**
 * The movie `addMovie` returns when the title was already tracked — the bare `Movie`
 * row with no relations loaded. Narrow with `in` on a relation key before reading it.
 */
export type ExistingMovie = Prisma.MovieGetPayload<Record<string, never>>;

export type AddMovieResult = AddedMovie | ExistingMovie;
