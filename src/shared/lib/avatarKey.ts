import type { SniffedImageType } from '@/shared/types/sniffedImage';

/**
 * Where a portrait lives: `avatars/<userId>/<timestamp>-<random>.<ext>`.
 *
 * The key is derived server-side from the sniffed content type, never from the
 * client's filename — the same rule comment attachments follow. The random suffix
 * makes a replacement a new URL, so a browser that cached the old portrait cannot
 * show it over the new one.
 *
 * Pure and shared: the upload route mints the key, the serving route validates it,
 * and both must agree without importing a feature's internals.
 */
const EXTENSION: Record<SniffedImageType, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

const USER_ID_PATTERN = /^[A-Za-z0-9_-]{5,64}$/;
const FILE_PATTERN = /^\d{10,}-[a-z0-9]{8}\.(?:jpg|png|webp)$/;

export const AVATAR_PREFIX = 'avatars';

export const buildAvatarKey = (
  userId: string,
  mimeType: SniffedImageType,
  random: string,
  now = Date.now(),
): string => `${AVATAR_PREFIX}/${userId}/${now}-${random}.${EXTENSION[mimeType]}`;

export const isAvatarUserId = (value: string): boolean => USER_ID_PATTERN.test(value);

export const isAvatarFile = (value: string): boolean => FILE_PATTERN.test(value);

/** The relative URL this deployment serves a local-disk portrait from. */
export const avatarPublicPath = (userId: string, file: string): string =>
  `/api/profile/avatar/${userId}/${file}`;

/**
 * Recovers the storage key from a URL this app wrote (the local path or an
 * S3/CDN URL that embeds the key). Returns null for anything else, so a replace
 * only ever deletes a portrait object, never an arbitrary URL's tail.
 */
export const avatarKeyFromUrl = (url: string | null | undefined): string | null => {
  if (!url) return null;

  // The local serving route is `/api/profile/avatar/<userId>/<file>`; object
  // storage returns a URL that embeds the key itself (`…/avatars/<userId>/<file>`).
  const localMarker = '/api/profile/avatar/';
  const storedMarker = `/${AVATAR_PREFIX}/`;
  let tail: string | null = null;
  if (url.includes(localMarker)) {
    tail = url.slice(url.indexOf(localMarker) + localMarker.length);
  } else if (url.includes(storedMarker)) {
    tail = url.slice(url.indexOf(storedMarker) + storedMarker.length);
  }
  if (!tail) return null;

  const key = `${AVATAR_PREFIX}/${tail}`;
  const segments = key.split('/');
  if (segments.length !== 3) return null;
  const [, userId, file] = segments;
  if (!userId || !file || !isAvatarUserId(userId) || !isAvatarFile(file)) return null;
  return key;
};
