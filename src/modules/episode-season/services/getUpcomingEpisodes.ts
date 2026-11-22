import 'server-only';

import { addDays } from 'date-fns';
import { prisma } from '@/infra/db/prisma';
import { requireUserId } from '@/infra/tmdb/forUser';
import type { GetUpcomingMediaOptions } from '@/shared/types/getUpcomingMedia';
import { mapUpcomingEpisodes } from '@/modules/episode-season/mappers/mapUpcomingEpisodes';
import { syncStaleTrackedShows } from '@/modules/show/services/syncStaleTrackedShows';
import { DatabaseError, NotFoundError, ValidationError } from '@/shared/lib/errors';
import { parseWindowDays } from '@/shared/lib/validate';
import { ShowTrackingStatus } from '../../../../generated/prisma/enums';
import type { MappedUpcomingEpisode } from '@/modules/episode-season/types/upcomingEpisode';

export const getUpcomingEpisodes = async (
  options: GetUpcomingMediaOptions = {},
): Promise<MappedUpcomingEpisode[]> => {
  try {
    const days = parseWindowDays(options.days);

    try {
      await syncStaleTrackedShows();
    } catch {
    }

    const now = new Date();
    const futureDate = addDays(now, days);
    const userId = await requireUserId();

    const episodes = await prisma.episode.findMany({
      where: {
        airDate: { gt: now, lte: futureDate },
        season: {
          seasonNumber: { gt: 0 },
          show: {
            userId,
            tracking: {
              status: { in: [ShowTrackingStatus.WATCHING, ShowTrackingStatus.PLAN_TO_WATCH] },
            },
          },
        },
      },
      include: { tracking: true, season: { include: { show: true } } },
      orderBy: [{ airDate: 'asc' }, { episodeNumber: 'asc' }],
    });

    return mapUpcomingEpisodes(episodes);
  } catch (error) {
    if (error instanceof ValidationError || error instanceof NotFoundError) throw error;
    throw new DatabaseError('Failed to load upcoming episodes', { cause: error });
  }
};
