import type { SearchSectionProps } from '@/features/discovery/search/types/searchSection';

/**
 * One horizontal band of the unified search page. The count is rendered next to
 * the title so an empty section still says what it looked for and found none.
 */
export const SearchSection = ({ title, count, icon: Icon, children, empty }: SearchSectionProps) => (
  <section className="space-y-3" aria-label={title}>
    <div className="flex items-center gap-2 border-b border-line pb-2.5">
      <Icon size={14} className="text-accent-ink" aria-hidden />
      <h2 className="text-xs font-bold tracking-wide text-ink-secondary uppercase">{title}</h2>
      <span className="rounded-pill border border-line bg-surface-soft px-1.5 py-px text-micro font-semibold text-ink-muted">
        {count}
      </span>
    </div>
    {count === 0 ? empty : children}
  </section>
);
