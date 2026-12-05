import type { Prisma } from '../../../../generated/prisma/client';

/**
 * The row shape `addShow` returns: the created show with its tracking, genres and
 * every season/episode eager-loaded. Declared rather than inferred because inference
 * collapses the deeply-nested include to `any` (Article I.2), and because the
 * early-return branch (`existing` show) is a different type from the create branch.
 */
export type AddedShow = Prisma.ShowGetPayload<{
  include: {
    tracking: true;
    genres: true;
    seasons: {
      include: {
        episodes: {
          include: { tracking: true };
        };
      };
    };
  };
}>;

/**
 * The show `addShow` returns when the title was already tracked — the bare `Show`
 * row from `findUnique`, with no relations loaded. Narrow with `in` on a relation
 * key (`'seasons' in result`) before reading relations.
 */
export type ExistingShow = Prisma.ShowGetPayload<Record<string, never>>;

export type AddShowResult = AddedShow | ExistingShow;
