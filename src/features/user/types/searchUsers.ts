/** One mention/search hit: the public fields plus the viewer's follow state. */
export type UserSearchRow = {
  id: string;
  username: string;
  name: string | null;
  image: string | null;
  isFollowed: boolean;
};

/** A search either returns rows or one sentence the composer can ignore. */
export type SearchUsersResult = { ok: true; users: UserSearchRow[] } | { ok: false; error: string };
