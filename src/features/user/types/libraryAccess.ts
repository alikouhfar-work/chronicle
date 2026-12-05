/**
 * How much of an account's library the current viewer may read. Decided once,
 * server-side, by `canViewLibrary`; the UI only chooses which surface to show.
 */
export type LibraryAccess = 'granted' | 'followers-only' | 'private';
