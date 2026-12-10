'use client';

import dynamic from 'next/dynamic';

// Both dialogs only exist after a click, so they stay out of the page's first-load graph.
export const RewatchHistoryModal = dynamic(
  () =>
    import('@/features/rewatch/components/RewatchHistoryModal').then((m) => m.RewatchHistoryModal),
  { ssr: false },
);

export const WatchActionModal = dynamic(
  () => import('@/features/rewatch/components/WatchActionModal').then((m) => m.WatchActionModal),
  { ssr: false },
);
