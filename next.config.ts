import type { NextConfig } from 'next';
import { buildSecurityHeaders } from './src/infra/http/securityHeaders';

const nextConfig: NextConfig = {
  output: 'standalone',
  experimental: {
    // Marks this app as upgraded past the published security advisory so the CLI
    // stops interrupting builds to nag about it. Set by `next upgrade --agent=security`.
    agentUpgrade: 'security',
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'image.tmdb.org',
        pathname: '/t/p/**',
      },
      // The image proxy, when configured. A blocked CDN (Iran) leaves posters with no
      // other host to load from; see NEXT_PUBLIC_TMDB_IMAGE_PROXY_URL.
      ...(process.env.NEXT_PUBLIC_TMDB_IMAGE_PROXY_URL
        ? [
            {
              protocol: 'https' as const,
              hostname: new URL(process.env.NEXT_PUBLIC_TMDB_IMAGE_PROXY_URL).hostname,
              pathname: '/**',
            },
          ]
        : []),
    ],
  },
  async headers() {
    return [{ source: '/(.*)', headers: buildSecurityHeaders() }];
  },
  /**
   * The public profile moved from `/u/<handle>` to `/user/<handle>`. Old links
   * (shared reviews, mentions, bookmarks) keep working through a permanent
   * redirect, hash fragment preserved by the browser.
   */
  async redirects() {
    return [
      {
        source: '/u/:username',
        destination: '/user/:username',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
