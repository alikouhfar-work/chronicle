import Link from 'next/link';
import { IconChevronLeft } from '@tabler/icons-react';
import type { BackButtonProps } from '@/shared/types/backButton';

/**
 * The one back button in the app. Every page header renders this component
 * with an explicit `href`, so navigation is declarative, server-rendered, and
 * identical everywhere (no per-page `router.back()` variants).
 *
 * It is a control, not a badge: a 40px hairline box at `rounded-control`, the
 * chevron in the accent ink, and the destination named in the label. The previous
 * pill scaled itself up on hover, which read as a button that wanted attention
 * ahead of the page title; this one only brightens its boundary.
 */
export const BackButton = ({ href, label }: BackButtonProps) => (
  <Link
    href={href}
    className="group text-ink-secondary hover:text-ink inline-flex h-control w-fit max-w-full cursor-pointer items-center gap-2 rounded-control border border-line-control bg-surface-soft px-3 text-xs font-semibold transition-colors hover:border-line-strong hover:bg-surface-soft-hover"
  >
    <IconChevronLeft
      size={15}
      className="text-accent-ink shrink-0 transition-transform group-hover:-translate-x-0.5"
      aria-hidden
    />
    <span className="truncate">{label}</span>
  </Link>
);
