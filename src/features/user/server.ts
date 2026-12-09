
/**
 * Server-only public surface for `user` (Constitution Article III.2).
 *
 * Everything here reaches Prisma, `next/headers` or a `server-only` guard, so a
 * Client Component must never import it. It is a separate entry point from
 * `index.ts` precisely so the main barrel stays safe to reach from the browser: an
 * ESM re-export is unconditional, and one server module in a client graph fails
 * `next build` with "You're importing a module that depends on next/headers" or an
 * unresolved Node builtin.
 */
export { canViewLibrary } from './services/canViewLibrary';
export { getFollowList } from './services/getFollowList';
export { getFollowCounts, getFollowState } from './services/getFollowState';
export { getFollowedHandles } from './services/getFollowedHandles';
export { getProfileActivity } from './services/getProfileActivity';
export { getProfileGraphPreview } from './services/getProfileGraphPreview';
export { getProfileLibrary } from './services/getProfileLibrary';
export { getProfileSpotlight } from './services/getProfileSpotlight';
export { getProfileStats } from './services/getProfileStats';
export { getProfileSignIn } from './services/getProfileSignIn';
export { getProfileSummary } from './services/getProfileSummary';
export { getPublicProfile } from './services/getPublicProfile';
export { searchUsers } from './services/searchUsers';
