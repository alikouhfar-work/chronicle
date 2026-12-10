import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { LibraryDetailsActionsMenu } from './LibraryDetailsActionsMenu';
import { Button } from '@/shared/ui/Button';

/**
 * The menu takes a list, not children — so the contract worth pinning is that the
 * panel renders exactly the supplied rows, in order, and that a caller can drop an
 * action by passing a falsy entry instead of editing markup.
 */
describe('LibraryDetailsActionsMenu', () => {
  it('renders one row per supplied action, in order, skipping falsy entries', () => {
    render(
      <LibraryDetailsActionsMenu
        actions={[
          <Button key="watch" type="button">
            Mark all episodes watched
          </Button>,
          undefined,
          <Button key="share" type="button">
            Share
          </Button>,
        ]}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'More actions' }));

    const rows = within(screen.getByRole('menu')).getAllByRole('button');
    expect(rows.map((row) => row.textContent)).toEqual(['Mark all episodes watched', 'Share']);
  });

  it('renders no trigger at all when the list is empty', () => {
    const { container } = render(<LibraryDetailsActionsMenu actions={[undefined, null]} />);

    expect(container).toBeEmptyDOMElement();
  });
});
