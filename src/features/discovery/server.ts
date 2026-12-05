
/**
 * Server-only public surface for `discovery` (Constitution Article III.2).
 *
 * Everything here reaches Prisma, `next/headers` or a `server-only` guard, so a
 * Client Component must never import it. It is a separate entry point from
 * `index.ts` precisely so the main barrel stays safe to reach from the browser: an
 * ESM re-export is unconditional, and one server module in a client graph fails
 * `next build` with "You're importing a module that depends on next/headers" or an
 * unresolved Node builtin.
 */
export { searchPeople } from './search/queries/searchPeople';
export { PersonDetails } from './person/components/PersonDetails';
export { SEARCH_PAGE_COPY, SearchForm, SearchResultLoading } from './search';
export { TitleDetailsView } from './search/components/TitleDetailsView';
export { UnifiedSearchResults } from './search/components/UnifiedSearchResults';
export { getCombinedCredits, getPerson } from './person';
export { getGenreDictionary } from './genre';
export { getSearchPreview } from './search/queries/getSearchPreview';
export { getTitleDetails } from './search/queries/getTitleDetails';
export { searchMedia } from './search/queries/searchMedia';
