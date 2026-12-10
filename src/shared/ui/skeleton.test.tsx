import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { Skeleton } from './Skeleton';

/**
 * A skeleton's job is an exact box model, and a stub that stands in for a control
 * has to carry that control's radius. `className` cannot be trusted for it — two
 * radius utilities resolve by Tailwind's sort order, not by attribute order — so the
 * radius is a prop and the default matches the block shape the system already used.
 */
describe('Skeleton', () => {
  it('defaults to the xs radius and the shared pulse fill', () => {
    const { container } = render(<Skeleton className="h-4 w-10" />);

    const block = container.firstElementChild as HTMLElement;
    expect(block).toHaveClass('animate-pulse', 'bg-surface-raised', 'rounded-xs');
    expect(block).toHaveAttribute('aria-hidden', 'true');
  });

  it('takes the radius of the control it stands in for', () => {
    const { container } = render(
      <>
        <Skeleton className="h-8 w-8" radius="control" />
        <Skeleton className="size-9" radius="pill" />
        <Skeleton className="h-11 w-20" radius="none" />
      </>,
    );

    const [control, pill, none] = Array.from(container.children) as HTMLElement[];
    expect(control).toHaveClass('rounded-control');
    expect(pill).toHaveClass('rounded-pill');
    expect(none).toHaveClass('rounded-none');
    // Exactly one radius: the prop replaces the default rather than adding to it.
    const blocks = [control, pill, none].filter((block): block is HTMLElement => Boolean(block));
    for (const block of blocks) {
      expect(block.className.match(/rounded-(xs|control|pill|none)/g)).toHaveLength(1);
    }
  });

  it('keeps a numeric height on the style, not the class list', () => {
    const { container } = render(<Skeleton height={340} />);

    expect((container.firstElementChild as HTMLElement).style.height).toBe('340px');
  });
});
