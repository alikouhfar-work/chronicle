import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StatusBadge } from './StatusBadge';
import { STATUS_TONES } from '@/shared/constants/statusBadge';

describe('StatusBadge', () => {
  it('renders every tone with its soft frame and a dot by default', () => {
    for (const tone of STATUS_TONES) {
      const { unmount } = render(<StatusBadge tone={tone}>{tone}</StatusBadge>);
      const badge = screen.getByText(tone);

      expect(badge.className).toContain('rounded-xs');
      expect(badge.className).not.toContain('rounded-pill');
      expect(badge.querySelector('[aria-hidden="true"]')).not.toBeNull();
      unmount();
    }
  });

  it('can drop the dot when a word already carries the state', () => {
    render(<StatusBadge dot={false}>Quiet</StatusBadge>);
    expect(screen.getByText('Quiet').querySelector('[aria-hidden="true"]')).toBeNull();
  });
});
