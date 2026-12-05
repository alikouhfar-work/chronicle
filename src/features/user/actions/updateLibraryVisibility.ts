'use server';

import { prisma } from '@/infra/db/prisma';
import { requireUserId } from '@/infra/tmdb/forUser';
import { VISIBILITY_TO_DB } from '@/features/user/lib/libraryVisibility';
import type { ProfileLibraryVisibility } from '@/features/user/types/profileLibrary';
import { logError } from '@/infra/logging/logger';

export type UpdateVisibilityResult = {
  success: boolean;
  error?: string;
};

/**
 * Owner-scoped and total: the value must be one of the three app values, so a
 * caller cannot widen visibility with a value the enum does not have.
 */
export const updateLibraryVisibility = async (
  value: ProfileLibraryVisibility,
): Promise<UpdateVisibilityResult> => {
  let userId: string;
  try {
    userId = await requireUserId();
  } catch {
    return { success: false, error: 'You must be signed in to change this.' };
  }

  const next = VISIBILITY_TO_DB[value];
  if (!next) {
    return { success: false, error: 'Unknown visibility option.' };
  }

  try {
    await prisma.user.update({
      where: { id: userId },
      data: { libraryVisibility: next },
      select: { id: true },
    });

    return { success: true };
  } catch (error) {
    logError({ event: 'user.visibility', action: 'updateLibraryVisibility', error });
    return { success: false, error: 'Could not save your preference. Please try again.' };
  }
};
