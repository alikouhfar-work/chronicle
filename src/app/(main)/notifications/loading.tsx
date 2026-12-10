import { Skeleton } from '@/shared/ui/Skeleton';

/**
 * The notifications inbox, held still while the page's data arrives.
 *
 * Measured on the rendered page at 1440: an 86px head, then a list whose rows are
 * `border-b` + `py-3.5` around a 32px monogram and two text lines (20px title,
 * 16px meta) — about 67px per row. The stub repeats the row's own structure so the
 * hairlines land where the real rows put them.
 */
const NotificationsLoading = () => (
  <article
    aria-busy="true"
    aria-label="Loading notifications"
    className="animate-fade-in space-y-6 font-sans select-none md:space-y-8"
  >
    <header className="space-y-2">
      <Skeleton className="h-[13px] w-28" />
      <Skeleton className="h-[35px] w-60" />
      <Skeleton className="h-[18px] w-full max-w-sm" />
    </header>

    <ul className="m-0 list-none border-t border-line p-0">
      {[0, 1, 2, 3, 4, 5].map((row) => (
        <li key={row} className="flex items-start gap-3 border-b border-line py-3.5">
          <Skeleton className="size-8 shrink-0" radius="pill" />
          <span className="min-w-0 flex-1">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="mt-1 h-3 w-1/3" />
          </span>
        </li>
      ))}
    </ul>

    <p className="sr-only">Loading your notifications…</p>
  </article>
);

export default NotificationsLoading;
