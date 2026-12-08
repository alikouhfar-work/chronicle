import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ShowcaseComponentsSection } from './_components/ShowcaseComponentsSection';
import { ShowcaseInputsSection } from './_components/ShowcaseInputsSection';
import { ShowcaseTokensSection } from './_components/ShowcaseTokensSection';
import {
  SHOWCASE_AVATAR_SIZES,
  SHOWCASE_INPUT_SIZES,
  SHOWCASE_INPUT_VARIANTS,
  SHOWCASE_TOASTS,
} from './constants';
import { INPUT_SIZES, INPUT_VARIANTS } from '@/shared/constants/input';

/**
 * The gallery's coverage contract.
 *
 * "Add all the variants to the showcase" decays the moment a component grows a
 * value nobody mounts: the gallery keeps rendering three of four states and still
 * passes every other gate, because nothing compares the two lists. These assertions
 * do — for the field's two explicit axes, and negatively controlled by the fact
 * that the loops read the components' own constants rather than a literal.
 */
describe('design-system gallery', () => {
  it('mounts every input variant and size the component declares', () => {
    render(<ShowcaseInputsSection />);

    // The lists the component itself is typed against, not a copy.
    expect(SHOWCASE_INPUT_VARIANTS.map((entry) => entry.id).sort()).toEqual(
      [...INPUT_VARIANTS].sort(),
    );
    expect(SHOWCASE_INPUT_SIZES.map((entry) => entry.id).sort()).toEqual([...INPUT_SIZES].sort());

    for (const variant of INPUT_VARIANTS) {
      expect(
        screen.getByLabelText(`Title, ${variant}`),
        `variant "${variant}" has no specimen`,
      ).toBeTruthy();
    }

    for (const size of INPUT_SIZES) {
      expect(screen.getByLabelText(`Title, size ${size}`), `size "${size}" has no specimen`).toBeTruthy();
    }
  });

  it('renders the field with a prefix, a suffix, and both at once', () => {
    render(<ShowcaseInputsSection />);

    // Structure, not text: an icon prefix has no text content at all, which is
    // exactly the probe artifact this codebase has been bitten by before.
    const prefixOnly = screen.getByLabelText('Search');
    const prefixBox = prefixOnly.parentElement;
    expect(prefixBox?.children.length).toBe(2); // prefix slot, input
    expect(prefixBox?.firstElementChild?.querySelector('svg')).toBeTruthy();

    const both = screen.getByLabelText('Handle');
    const bothBox = both.parentElement;
    expect(bothBox?.children.length).toBe(3); // prefix slot, input, suffix slot
    expect(bothBox?.lastElementChild?.querySelector('svg')).toBeTruthy();
  });

  it('renders every toast tone and every avatar size', () => {
    render(<ShowcaseComponentsSection />);

    for (const toast of SHOWCASE_TOASTS) {
      expect(screen.getByText(toast.title)).toBeTruthy();
    }

    for (const size of SHOWCASE_AVATAR_SIZES) {
      // One monogram tile per size, each captioned with its own name.
      expect(screen.getByText(size.id)).toBeTruthy();
    }
  });

  it('shows the geometry tokens as rendered boxes', () => {
    render(<ShowcaseTokensSection />);

    expect(screen.getByText('h-control')).toBeTruthy();
    expect(screen.getByText('rounded-control')).toBeTruthy();
  });

  it('mounts the multi-line sibling in both of its states', () => {
    render(<ShowcaseInputsSection />);

    // The textarea shares `.input-box`, so it must be reviewable here too — it is
    // the same surface every composer in the app now uses.
    expect(screen.getByLabelText('Private note').parentElement).toHaveClass('input-box');
    expect(screen.getByLabelText('Report note').parentElement).toHaveClass('input-box--invalid');
  });
});
