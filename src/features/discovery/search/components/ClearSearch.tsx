import Link from 'next/link';
import type { ClearSearchProps } from '@/features/discovery/search/types/clearSearch';

/** The "no results" escape hatch: back to the empty search page. */
export const ClearSearch = ({ href = '/search' }: ClearSearchProps) => (
  <Link
    href={href}
    className="apple-pill-btn cursor-pointer border border-line bg-surface-soft px-4 py-2 text-xs font-semibold text-ink-secondary hover:bg-surface-soft-hover"
  >
    Clear search
  </Link>
);
