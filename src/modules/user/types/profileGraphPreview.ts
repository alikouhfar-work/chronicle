/**
 * The face stacks the rail's Community rows draw.
 *
 * Both lists are ordered `most recent edge first`: the people who just followed
 * you (or who you just followed) are the ones worth previewing, and a stable
 * order keeps the stack from reshuffling between renders. The count itself comes
 * from `getFollowState`, never from `length` — the stack is a capped preview, and
 * reading it as the total would report four followers to someone with four
 * hundred.
 */
export type ProfileGraphPreviewPerson = {
  id: string;
  /** The display name, or the handle when the account never set one. */
  name: string | null;
  username: string | null;
  image: string | null;
};

export type ProfileGraphPreview = {
  followers: ProfileGraphPreviewPerson[];
  following: ProfileGraphPreviewPerson[];
};
