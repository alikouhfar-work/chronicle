/**
 * Barrel — the feature's public surface (Constitution Article III.2).
 *
 * Cast and crew credit shapes plus the mapper that normalises TMDB's two credit
 * lists into one. Pure code only: nothing here reaches a database or the network,
 * so the barrel stays safe to import from a Client Component.
 */
export type { Credits, CreditsRaw } from './types/credit';
export { mapCredits } from './mappers/mapCredits';
