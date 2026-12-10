import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { LibraryFilters } from '@/features/library/components/LibraryFilters';

const createQueryString = vi.fn();

vi.mock('@/shared/hooks/useQueryString', () => ({
  useQueryString: () => ({
    searchParams: new URLSearchParams('type=tv'),
    createQueryString,
  }),
}));

/**
 * The sort control used to be a native `<select>` with a hand-drawn chevron; it is
 * the shared `Dropdown` now. This pins the shape: a menu trigger, no select, and a
 * row that writes the same `?sort=` query parameter.
 */
describe('LibraryFilters sort', () => {
  it('renders the shared menu trigger, not a select', () => {
    render(<LibraryFilters />);

    expect(document.querySelector('select')).toBeNull();

    const trigger = screen.getByRole('button', { name: 'Sort library: Recently Added' });
    expect(trigger).toHaveAttribute('aria-haspopup', 'menu');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('writes the chosen ordering through the shared menu', () => {
    render(<LibraryFilters />);

    fireEvent.click(screen.getByRole('button', { name: 'Sort library: Recently Added' }));

    const menu = screen.getByRole('menu', { name: 'Sort library' });
    fireEvent.click(within(menu).getByRole('menuitem', { name: 'Title A-Z' }));

    expect(createQueryString).toHaveBeenCalledWith('sort', 'title');
    expect(screen.queryByRole('menu')).toBeNull();
  });
});
