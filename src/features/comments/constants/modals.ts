'use client';

import dynamic from 'next/dynamic';

// Only mounts once a reader opens the reason picker.
export const CommentReportForm = dynamic(
  () => import('@/features/comments/components/CommentReportForm').then((m) => m.CommentReportForm),
  { ssr: false },
);
