import 'server-only';

import { prisma } from '@/infra/db/prisma';
import {
  parseRewatchMediaType,
  toDbRewatchMediaType,
} from '@/features/rewatch/lib/mediaType';
import type { RewatchHistoryResult } from '@/features/rewatch/types/rewatch';
import { AppError, DatabaseError } from '@/shared/lib/errors';
import { parseDbId } from '@/shared/lib/validate';
import { getOwnedMediaRef } from './rewatchWriteSupport';

export const getRewatchHistory = async (input: {
  userId: string;
  mediaType: unknown;
  mediaId: unknown;
}): Promise<RewatchHistoryResult> => {
  const mediaType = parseRewatchMediaType(input.mediaType);
  const mediaId = parseDbId(input.mediaId, 'mediaId');

  try {
    const target = await getOwnedMediaRef(prisma, input.userId, mediaType, mediaId);
    const history = await prisma.rewatchLog.findMany({
      where: {
        userId: input.userId,
        mediaType: toDbRewatchMediaType(mediaType),
        mediaId,
      },
      orderBy: [{ rewatchedAt: 'asc' }, { id: 'asc' }],
      select: { id: true, rewatchedAt: true },
    });

    return {
      mediaType,
      mediaId,
      rewatchCount: target.rewatchCount,
      history,
    };
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new DatabaseError(`Failed to load watch history for "${mediaId}"`, {
      cause: error,
    });
  }
};
