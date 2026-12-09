import { NextResponse } from 'next/server';
import { getCommentStorage } from '@/infra/storage/storage';
import {
  AVATAR_PREFIX,
  isAvatarFile,
  isAvatarUserId,
} from '@/shared/lib/avatarKey';

export const runtime = 'nodejs';

const MIME_BY_EXTENSION: Record<string, string> = {
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

type AvatarFileContext = {
  params: Promise<{ userId: string; file: string }>;
};

/**
 * Serves a local-disk portrait. With object storage configured the stored URL is the
 * bucket's public URL and this route is not reached; it exists because the
 * development backend has no other way to hand a file to the browser.
 *
 * Only `avatars/<userId>/<file>` is addressable — the same shape the upload mints —
 * so the route cannot be used to read any other stored object.
 */
export const GET = async (
  _request: Request,
  { params }: AvatarFileContext,
): Promise<NextResponse> => {
  const { userId, file } = await params;
  if (!isAvatarUserId(userId) || !isAvatarFile(file)) {
    return NextResponse.json({ error: 'Not found.' }, { status: 404 });
  }

  try {
    const buffer = await getCommentStorage().readBuffer(`${AVATAR_PREFIX}/${userId}/${file}`);
    const extension = file.split('.').pop()?.toLowerCase() ?? '';

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        'Content-Type': MIME_BY_EXTENSION[extension] ?? 'application/octet-stream',
        'Content-Length': String(buffer.length),
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return NextResponse.json({ error: 'Not found.' }, { status: 404 });
  }
};
