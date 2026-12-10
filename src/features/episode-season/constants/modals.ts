'use client';

import dynamic from 'next/dynamic';

export const WatchActionModal = dynamic(
  () => import('@/features/rewatch/components/WatchActionModal').then((m) => m.WatchActionModal),
  { ssr: false },
);

export const EpisodeWatchScopeDialog = dynamic(
  () =>
    import('@/features/episode-season/components/EpisodeWatchScopeDialog').then(
      (m) => m.EpisodeWatchScopeDialog,
    ),
  { ssr: false },
);
