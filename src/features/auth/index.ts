export { LoginForm } from './components/LoginForm';
export { SignupForm } from './components/SignupForm';

/**
 * Barrel — the feature's public surface (Constitution Article III.2).
 *
 * Everything below is what code OUTSIDE `src/features/auth/` may import; this file
 * is the only legal entry point, and calling code must never deep-import an internal
 * file. The list was derived from real call sites, so it is the exported capability
 * set rather than the whole module, and internals stay unexported on purpose. Add a
 * re-export here only when a genuine external consumer needs it.
 */
export type { LoginPageProps } from './types/loginPage';
export type { SignupPageProps } from './types/signupPage';
