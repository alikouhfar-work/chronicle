import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { ProfileLibrarySortDropdown } from '@/features/user/components/ProfileLibrarySortDropdown';

/**
 * The shelf's ordering chip is the shared `Dropdown`, not the native `<select>`
 * that used to sit invisibly over the label.
 */
describe('ProfileLibrarySortDropdown', () => {
  it('shows the current ordering and no select element', () => {
    render(<ProfileLibrarySortDropdown value="rating" onChange={vi.fn()} />);

    expect(document.querySelector('select')).toBeNull();
    expect(
      screen.getByRole('button', { name: 'Sort the shelf: Highest rated' }),
    ).toHaveAttribute('aria-haspopup', 'menu');
  });

  it('selects through the shared menu', () => {
    const onChange = vi.fn();
    render(<ProfileLibrarySortDropdown value="recent" onChange={onChange} />);

    fireEvent.click(screen.getByRole('button', { name: 'Sort the shelf: Recently added' }));
    fireEvent.click(
      within(screen.getByRole('menu', { name: 'Sort the shelf' })).getByRole('menuitem', {
        name: 'Title A–Z',
      }),
    );

    expect(onChange).toHaveBeenCalledWith('title');
  });
});
