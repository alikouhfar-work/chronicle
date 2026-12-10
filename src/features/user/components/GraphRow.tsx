import Link from 'next/link';
import { IconChevronRight } from '@tabler/icons-react';
import { AvatarStack } from '@/features/user/components/AvatarStack';
import type { GraphRowProps } from '@/features/user/types/profileRail';
import { Button } from '@/shared/ui/Button';

/**
 * One Community row: the faces, the count and a chevron, opening a list.
 *
 * A link when no drawer handler is supplied — these routes are the only linkable
 * version of the lists, so they are never removed — and a button when there is one,
 * because opening a panel is not a navigation and must not look like one to
 * assistive tech or to the back button.
 */
export const GraphRow = ({ tab, href, faces, count, noun, onOpen }: GraphRowProps) => {
  const className =
    'flex min-h-10 w-full items-center gap-2.5 rounded-xs pr-2 text-micro text-ink-muted transition-colors hover:bg-surface-soft hover:text-ink';

  const body = (
    <>
      <AvatarStack people={faces} />
      <span className="flex-1 text-left">
        <strong className="font-extrabold text-ink tabular-nums">{count}</strong> {noun}
      </span>
      <IconChevronRight size={13} className="shrink-0 text-ink-subtle" aria-hidden />
    </>
  );

  if (!onOpen) {
    return (
      <Link href={href} className={className}>
        {body}
      </Link>
    );
  }

  return (
    <Button
      type="button"
      variant="ghost"
      tone="neutral"
      size="sm"
      onClick={() => onOpen(tab)}
      aria-haspopup="dialog"
      aria-label={`${count} ${noun}`}
      className="min-h-10 w-full gap-2.5 rounded-xs pr-2 text-micro text-ink-muted"
    >
      {body}
    </Button>
  );
};
