/**
 * Server-only public surface for `notes` (Constitution Article III.2).
 *
 * Everything here reaches Prisma, `next/headers` or a `server-only` guard, so a
 * Client Component must never import it. It is a separate entry point from
 * `index.ts` so the main barrel stays safe to reach from the browser: an ESM
 * re-export is unconditional, and one server module in a client graph fails
 * `next build`.
 */

export { listNotesForUser } from '@/features/notes/services/listNotesForUser';
