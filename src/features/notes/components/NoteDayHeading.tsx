import { countLabel } from '@/features/notes/lib/groupNotesByDay';
import type { NoteDayHeadingProps } from '@/features/notes/types/noteDayHeading';

/**
 * The day heading that anchors a group on the axis.
 *
 * The tick is square-ish on purpose: roundness applies to chrome, not to data
 * geometry, and a pill on a 15px marker would read as a bullet rather than a node.
 */
export const NoteDayHeading = ({ label, count }: NoteDayHeadingProps) => (
  <div className="mb-3 flex items-center gap-3">
    <span
      aria-hidden
      className="border-accent-line bg-canvas relative z-10 grid size-[15px] shrink-0 place-items-center rounded-xs border"
    >
      <span className="bg-accent-strong size-[5px] rounded-[1px]" />
    </span>
    <span className="text-ink-muted font-mono text-micro font-bold tracking-label uppercase">
      {label}
    </span>
    <span className="bg-line h-px flex-1" />
    <span className="text-ink-subtle text-micro font-medium tabular-nums">
      {countLabel(count)}
    </span>
  </div>
);
