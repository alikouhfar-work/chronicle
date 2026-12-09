/**
 * Server-only public surface for `person` (Constitution Article III.2).
 *
 * The person page is composed on the server: the detail read, the combined
 * credits read and the component that renders both.
 */
export { PersonDetails } from './components/PersonDetails';
export { getPerson } from './queries/getPerson';
export { getCombinedCredits } from './queries/getCombinedCredits';
