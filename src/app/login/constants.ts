/**
 * Auth.js error codes, in the language a person can act on.
 *
 * The login page receives `?error=<code>`; anything not in this map falls back to
 * a neutral sentence rather than showing the raw code.
 */
export const LOGIN_ERROR_MESSAGES: Record<string, string> = {
  CredentialsSignin: 'Incorrect email or password. Please try again.',
  CallbackRouteError: 'Sign-in failed. Please try again.',
  OAuthSignin: 'Could not reach the identity provider. Please try again.',
  OAuthCallback: 'The identity provider rejected the sign-in. Please try again.',
  OAuthAccountNotLinked:
    'This email is already linked to another sign-in method. Try that method instead.',
  Configuration: 'The server is missing sign-in configuration. Please contact the administrator.',
};
