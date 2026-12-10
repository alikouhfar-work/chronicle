import { setupServer } from 'msw/node';

/**
 * The network boundary for the unit suite.
 *
 * Tests add handlers with `server.use(...)`; `vitest.setup.ts` starts the server,
 * resets handlers between tests and closes it at the end. Unhandled requests are
 * bypassed so a suite that never touches the network behaves exactly as before —
 * the point of adopting MSW here is that a suite *can* describe a real HTTP
 * exchange instead of replacing `fetch` with a hand-shaped object.
 */
export const server = setupServer();
