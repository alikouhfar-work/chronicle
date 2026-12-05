
/**
 * Server-only public surface for `comments` (Constitution Article III.2).
 *
 * Everything here reaches Prisma, `next/headers` or a `server-only` guard, so a
 * Client Component must never import it. It is a separate entry point from
 * `index.ts` precisely so the main barrel stays safe to reach from the browser: an
 * ESM re-export is unconditional, and one server module in a client graph fails
 * `next build` with "You're importing a module that depends on next/headers" or an
 * unresolved Node builtin.
 */
export { toInitialCommentPage } from './lib/toInitialCommentPage';
export { checkAttachmentQuota } from './services/checkAttachmentQuota';
export { applyModerationDecision, listModerationQueue } from './services/moderateComments';
export { buildCommentAttachmentKey } from './lib/attachmentKey';
