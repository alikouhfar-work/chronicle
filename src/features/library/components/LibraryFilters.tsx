'use client';

import { IconArrowsUpDown, IconSearch, IconX } from '@tabler/icons-react';
import { useOptimistic, useEffect, useState, useTransition } from 'react';
import { statusFilters } from '@/features/library/lib/statusFilters';
import { Input } from '@/shared/ui/Input';
import { StatusChange } from '@/shared/ui/StatusChange';
import { useQueryString } from '@/shared/hooks/useQueryString';

export const LibraryFilters = () => {
  const { searchParams, createQueryString } = useQueryString();
  // useOptimistic setters must run inside a transition or action — calling
  // them directly logs "An optimistic state update occurred outside a
  // transition or action". The router.replace navigation itself stays
  // urgent (see useQueryString) so <Suspense> shows the skeleton natively.
  const [, startTransition] = useTransition();

  const urlSearch = searchParams.get('search') ?? '';
  const [searchQuery, setSearchQuery] = useState(urlSearch);

  const typeFilter = searchParams.get('type') || 'tv';
  const sortFilter = searchParams.get('sort') || 'recent';
  const statusFilter = searchParams.get('status') || 'all';

  // Optimistic status selection: the URL update via router.replace can lag
  // on slow networks, so reflect the tapped filter immediately and sync
  // back when the URL catches up (including browser back/forward, which
  // changes the URL without going through selectStatus).
  const [optimisticStatus, setOptimisticStatus] = useOptimistic(statusFilter);

  useEffect(() => {
    startTransition(() => {
      setOptimisticStatus(statusFilter);
    });
  }, [statusFilter, setOptimisticStatus, startTransition]);

  const selectStatus = (statusId: string) => {
    startTransition(() => {
      setOptimisticStatus(statusId);
    });
    createQueryString('status', statusId);
  };

  const clearFilters = () => {
    setSearchQuery('');
    createQueryString({
      search: '',
      status: 'all',
      sort: 'recent',
      type: 'tv',
    });
  };

  useEffect(() => {
    if (searchQuery === urlSearch) return;

    const timeout = setTimeout(() => {
      createQueryString('search', searchQuery);
    }, 500);

    return () => clearTimeout(timeout);
  }, [searchQuery, urlSearch, createQueryString]);

  return (
    <div className="glass-card flex flex-col gap-4 rounded-card border border-line p-5 md:p-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <Input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          aria-label="Filter library by title"
          placeholder={
            typeFilter === 'tv'
              ? 'Filter series by title or genre...'
              : 'Filter movies by title or genre...'
          }
          variant="soft"
          size="md"
          prefix={<IconSearch size={15} aria-hidden />}
          inputClassName="font-medium sm:text-xs"
          suffix={
            searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="rounded-xs p-1 text-ink-muted transition-colors hover:text-ink"
              >
                <IconX size={13} />
              </button>
            ) : undefined
          }
          className="md:flex-1"
        />

        <div className="flex shrink-0 items-center gap-2 self-end text-xs md:self-auto">
          <span className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
            <IconArrowsUpDown size={13} className="text-accent-ink" />
            Sort by:
          </span>
          <div className="relative">
            <select
              value={sortFilter}
              onChange={(e) => createQueryString('sort', e.target.value)}
              aria-label="Sort library"
              className="cursor-pointer appearance-none rounded-control border border-line-control bg-surface-soft px-3.5 py-2 pr-7 text-base font-medium text-ink-secondary transition-colors hover:border-ink-subtle sm:text-xs"
            >
              <option value="recent" className="bg-surface-raised text-ink">
                Recently Added
              </option>
              <option value="title" className="bg-surface-raised text-ink">
                Title A-Z
              </option>
              <option value="year" className="bg-surface-raised text-ink">
                Release Year
              </option>
            </select>
            <div className="pointer-events-none absolute top-3 right-2.5 text-micro text-ink-muted">
              ▼
            </div>
          </div>
        </div>
      </div>

      {/* Status Filters: the shared status switcher, not a tab strip or a pill
          row. These five statuses are one exclusive set over one list — the same
          shape the details page uses to change a title's state, so the two read as
          one control with two jobs. */}
      <div className="flex flex-col-reverse justify-between gap-3 border-t border-line pt-3 sm:flex-row sm:items-center">
        {searchQuery || statusFilter !== 'all' ? (
          <button
            onClick={clearFilters}
            className="text-accent-ink hover:text-accent-ink flex cursor-pointer items-center gap-1.5 self-start text-xs font-medium hover:underline sm:self-auto"
          >
            <IconX size={13} />
            <span>Reset Filters</span>
          </button>
        ) : (
          <div />
        )}

        <StatusChange
          ariaLabel="Filter by status"
          value={optimisticStatus}
          onChange={selectStatus}
          options={statusFilters.map((status) => ({
            id: status.id,
            label: status.title,
            dotClassName: status.indicatorColor,
          }))}
        />
      </div>
    </div>
  );
};
