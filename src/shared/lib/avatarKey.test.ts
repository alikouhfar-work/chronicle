import { describe, expect, it } from 'vitest';
import {
  avatarKeyFromUrl,
  avatarPublicPath,
  buildAvatarKey,
  isAvatarFile,
  isAvatarUserId,
} from './avatarKey';

describe('avatar keys', () => {
  it('mints a key from the userId, the sniffed type and a random suffix', () => {
    expect(buildAvatarKey('clx123abc', 'image/jpeg', 'abcdef12', 1760000000000)).toBe(
      'avatars/clx123abc/1760000000000-abcdef12.jpg',
    );
    expect(buildAvatarKey('clx123abc', 'image/png', 'abcdef12', 1760000000000)).toContain('.png');
    expect(buildAvatarKey('clx123abc', 'image/webp', 'abcdef12', 1760000000000)).toContain('.webp');
  });

  it('accepts only the shape it mints', () => {
    expect(isAvatarUserId('clx123abc')).toBe(true);
    expect(isAvatarUserId('../evil')).toBe(false);
    expect(isAvatarFile('1760000000000-abcdef12.jpg')).toBe(true);
    expect(isAvatarFile('1760000000000-abcdef12.svg')).toBe(false);
    expect(isAvatarFile('../../etc/passwd')).toBe(false);
    expect(isAvatarFile('1760000000000-abcdef12.jpg/../x')).toBe(false);
  });

  it('serves a local portrait from a same-origin path', () => {
    expect(avatarPublicPath('clx123abc', '1760000000000-abcdef12.jpg')).toBe(
      '/api/profile/avatar/clx123abc/1760000000000-abcdef12.jpg',
    );
  });

  it('recovers a key from every URL form this app writes, and nothing else', () => {
    const file = '1760000000000-abcdef12.jpg';
    expect(avatarKeyFromUrl(`/api/profile/avatar/clx123abc/${file}`)).toBe(
      `avatars/clx123abc/${file}`,
    );
    expect(avatarKeyFromUrl(`https://cdn.example.com/bucket/avatars/clx123abc/${file}`)).toBe(
      `avatars/clx123abc/${file}`,
    );
    // A URL that only happens to contain "avatars" is not a portrait key.
    expect(avatarKeyFromUrl(`https://cdn.example.com/avatars/logo.png`)).toBeNull();
    expect(avatarKeyFromUrl(`/api/profile/avatar/../x/${file}`)).toBeNull();
    expect(avatarKeyFromUrl('https://images.tmdb.org/t/p/w500/a.jpg')).toBeNull();
    expect(avatarKeyFromUrl(null)).toBeNull();
  });
});
