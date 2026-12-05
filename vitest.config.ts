import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      // Server-only guards are a runtime/bundler concern; tests import these
      // modules directly on Node.
      'server-only': path.resolve(__dirname, 'node_modules/server-only/empty.js'),
      // `next-auth` imports `next/server`, which Next resolves through its own
      // exports map but Node/Vite does not, so any suite whose import graph
      // reaches `infra/auth` fails with "Cannot find module". Feature barrels
      // widened those graphs, which is why this surfaced.
      'next/server': path.resolve(__dirname, 'node_modules/next/server.js'),
    },
  },
  test: {
    environment: 'jsdom',
    globals: false,
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['./vitest.setup.ts'],
    css: false,
    env: {
      // `infra/env` throws by name on access. Feature barrels widened import graphs
      // enough that pure-function suites now reach `infra/db/prisma`, so give the
      // environment a placeholder. No suite connects unless INTEGRATION_DB=1.
      DATABASE_URL: process.env.DATABASE_URL ?? 'postgresql://placeholder@localhost:5432/placeholder',
    },
    server: {
      deps: {
        // `next-auth` imports `next/server`, which resolves through Next's own
        // exports map but not through Node. Inlining lets the alias above apply
        // to it. Feature barrels widened enough import graphs to reach
        // `infra/auth`, which is why this surfaced.
        inline: ['next-auth'],
      },
    },
    // Integration suites share one Postgres database and truncate it between
    // tests, so their files must not run concurrently.
    ...(process.env.INTEGRATION_DB === '1' ? { fileParallelism: false, maxWorkers: 1 } : {}),
  },
});
