import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { requireUserId } from '@/infra/tmdb/forUser';
import { prisma } from '@/infra/db/prisma';
import { getCommentStorage } from '@/infra/storage/storage';
import { sniffImageType } from '@/shared/lib/sniffImage';
import { logError } from '@/infra/logging/logger';
import {
  avatarKeyFromUrl,
  avatarPublicPath,
  buildAvatarKey,
} from '@/shared/lib/avatarKey';

export const runtime = 'nodejs';

const MAX_AVATAR_BYTES = 4 * 1024 * 1024;
const NOSNIFF = { 'X-Content-Type-Options': 'nosniff' } as const;

const fail = (error: string, status: number) =>
  NextResponse.json({ ok: false, error }, { status, headers: NOSNIFF });

/**
 * Sets the signed-in account's portrait.
 *
 * Everything about the file is decided here, not by the client: the size cap is
 * checked from `Content-Length` before the body is parsed and again afterwards, the
 * type comes from magic bytes, and the storage key is minted from that type — the
 * same contract comment attachments follow. The stored URL is what the browser
 * later renders, so it points at a route this deployment owns rather than a
 * user-supplied address.
 */
export const POST = async (request: Request): Promise<NextResponse> => {
  let userId: string;
  try {
    userId = await requireUserId();
  } catch {
    return fail('Sign in to change your portrait.', 401);
  }

  const declared = Number(request.headers.get('content-length') ?? 0);
  if (Number.isFinite(declared) && declared > MAX_AVATAR_BYTES) {
    return fail('That image is larger than 4MB.', 413);
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) return fail('A file is required.', 400);

    const bytes = new Uint8Array(await file.arrayBuffer());
    if (bytes.length === 0) return fail('The uploaded file is empty.', 400);
    if (bytes.length > MAX_AVATAR_BYTES) return fail('That image is larger than 4MB.', 413);

    const mimeType = sniffImageType(bytes);
    if (!mimeType) return fail('That file is not a JPEG, PNG or WebP image.', 415);

    const storage = getCommentStorage();
    const storageKey = buildAvatarKey(userId, mimeType, randomUUID().slice(0, 8));
    await storage.writeBuffer(storageKey, Buffer.from(bytes), { contentType: mimeType });

    const segments = storageKey.split('/');
    const fileSegment = segments[2] ?? '';
    const url =
      storage.kind === 's3' ? storage.publicUrl(storageKey) : avatarPublicPath(userId, fileSegment);

    const previous = await prisma.user.findUnique({
      where: { id: userId },
      select: { image: true },
    });

    await prisma.user.update({ where: { id: userId }, data: { image: url } });

    // Best effort: the row already points at the new file, and an orphan is
    // collectable, so a failed delete must not fail the user's upload.
    const previousKey = avatarKeyFromUrl(previous?.image);
    if (previousKey) {
      await storage.remove(previousKey).catch((error: unknown) => {
        logError({
          event: 'user.avatar.removePrevious',
          action: 'removePreviousAvatar',
          userId,
          error,
        });
      });
    }

    return NextResponse.json({ ok: true, url }, { headers: NOSNIFF });
  } catch (error) {
    logError({ event: 'user.avatar.upload', action: 'uploadAvatar', userId, error });
    return fail('Could not save that image. Please try again.', 500);
  }
};

/** Clears the portrait. The account falls back to its monogram, never a broken image. */
export const DELETE = async (): Promise<NextResponse> => {
  let userId: string;
  try {
    userId = await requireUserId();
  } catch {
    return fail('Sign in to change your portrait.', 401);
  }

  try {
    const previous = await prisma.user.findUnique({
      where: { id: userId },
      select: { image: true },
    });

    await prisma.user.update({ where: { id: userId }, data: { image: null } });

    const previousKey = avatarKeyFromUrl(previous?.image);
    if (previousKey) {
      await getCommentStorage()
        .remove(previousKey)
        .catch((error: unknown) => {
          logError({
            event: 'user.avatar.remove',
            action: 'removeAvatar',
            userId,
            error,
          });
        });
    }

    return NextResponse.json({ ok: true }, { headers: NOSNIFF });
  } catch (error) {
    logError({ event: 'user.avatar.delete', action: 'deleteAvatar', userId, error });
    return fail('Could not remove that image. Please try again.', 500);
  }
};
