export type FollowCounts = {
  followers: number;
  following: number;
};

export type FollowState = FollowCounts & {
  /** True when the signed-in viewer follows this profile. */
  isFollowing: boolean;
  /** A viewer never sees a follow control on their own profile. */
  isSelf: boolean;
};

export type ToggleFollowResult = {
  success: boolean;
  error?: string;
  following?: boolean;
  followers?: number;
};
