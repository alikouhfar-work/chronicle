import { Skeleton } from '@/shared/ui/Skeleton';

/**
 * The notes list, held still while the page's data arrives.
 *
 * Measured on the rendered page at 1440: an 86px head (11px eyebrow, 8px gap,
 * 35px title, 8px gap, 18px description), then the 40px filter field capped at
 * `22rem`, then the timeline — 28px of top margin, a 16px day heading, and
 * 108px note cards separated by 12px.
 *
 * The card stub is the card, not a bar: `rounded-card` plus the same hairline and
 * padding as `NoteRow`, so the skeleton predicts the border it is standing in for.
 */
const NotesLoading = () => (
  <article
    aria-busy="true"
    aria-label="Loading notes"
    className="animate-fade-in space-y-6 font-sans select-none md:space-y-8"
  >
    <header className="space-y-2">
      <Skeleton className="h-[13px] w-24" />
      <Skeleton className="h-[35px] w-56" />
      <Skeleton className="h-[18px] w-full max-w-md" />
    </header>

    <Skeleton className="h-control w-full max-w-[22rem]" radius="control" />

    <div className="mt-7 space-y-3">
      <Skeleton className="h-4 w-24" />
      <ul className="m-0 ml-8 list-none space-y-3 p-0 max-sm:ml-6">
        {[0, 1].map((card) => (
          <li key={card} className="rounded-card border border-line bg-surface-soft p-3.5">
            <Skeleton className="h-4 w-11/12" />
            <Skeleton className="mt-2 h-4 w-2/3" />
          </li>
        ))}
      </ul>
    </div>

    <p className="sr-only">Loading your notes…</p>
  </article>
);

export default NotesLoading;
