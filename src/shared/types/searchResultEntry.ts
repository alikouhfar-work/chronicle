/**
 * A person as one search result. Lives in `shared` because both the discovery
 * search and the profile surfaces render it, and neither module may import the
 * other.
 */
export type SearchPerson = {
  id: number;
  name: string;
  profilePath: string | null;
  knownForDepartment: string;
};

/**
 * A user as one search result. Structurally identical to `PublicUser` plus the
 * viewer's follow state; kept here so search and profile agree without one
 * feature module importing another.
 */
export type SearchUser = {
  id: string;
  username: string;
  name: string | null;
  image: string | null;
  isFollowed: boolean;
};
