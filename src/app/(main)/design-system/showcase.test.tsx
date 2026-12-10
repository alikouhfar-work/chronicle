import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { ShowcaseComponentsSection } from './_components/ShowcaseComponentsSection';
import { ShowcaseInputsSection } from './_components/ShowcaseInputsSection';
import { ShowcaseTokensSection } from './_components/ShowcaseTokensSection';
import {
  SHOWCASE_AVATAR_SIZES,
  SHOWCASE_BUTTON_SIZES,
  SHOWCASE_BUTTON_TONES,
  SHOWCASE_BUTTON_VARIANTS,
  SHOWCASE_ICON_BUTTON_SIZES,
  SHOWCASE_INPUT_SIZES,
  SHOWCASE_INPUT_VARIANTS,
  SHOWCASE_SKELETON_RADII,
  SHOWCASE_TOASTS,
} from './constants';
import { BUTTON_SIZES, BUTTON_TONES, BUTTON_VARIANTS, ICON_BUTTON_SIZES } from '@/shared/constants/button';
import { INPUT_SIZES, INPUT_VARIANTS } from '@/shared/constants/input';
import { SKELETON_RADII } from '@/shared/constants/skeleton';
import { STATUS_TONES } from '@/shared/constants/statusBadge';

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
  it('mounts every button variant, tone and size the primitives declare', () => {
    render(<ShowcaseComponentsSection />);

    expect(SHOWCASE_BUTTON_VARIANTS.map((entry) => entry.id).sort()).toEqual(
      [...BUTTON_VARIANTS].sort(),
    );
    expect(SHOWCASE_BUTTON_TONES.map((entry) => entry.id).sort()).toEqual([...BUTTON_TONES].sort());
    expect(SHOWCASE_BUTTON_SIZES.map((entry) => entry.id).sort()).toEqual([...BUTTON_SIZES].sort());
    expect(SHOWCASE_ICON_BUTTON_SIZES.map((entry) => entry.id).sort()).toEqual(
      [...ICON_BUTTON_SIZES].sort(),
    );

    // The matrix: every variant × tone cell is a rendered button.
    for (const variant of BUTTON_VARIANTS) {
      for (const tone of BUTTON_TONES) {
        expect(
          screen.getByRole('button', { name: `Button ${variant} ${tone}` }),
          `button "${variant}/${tone}" has no specimen`,
        ).toBeTruthy();
      }
    }

    for (const size of BUTTON_SIZES) {
      expect(screen.getByRole('button', { name: `Button size ${size}` })).toBeTruthy();
    }
    for (const size of ICON_BUTTON_SIZES) {
      expect(screen.getByRole('button', { name: `IconButton size ${size}` })).toBeTruthy();
    }
  });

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

  it('mounts the multi-line sibling in every size and both states', () => {
    render(<ShowcaseInputsSection />);

    // The textarea is the surface every composer uses, so every size and both
    // states must be reviewable here.
    for (const size of INPUT_SIZES) {
      expect(screen.getByLabelText(`Textarea size ${size}`)).toBeInstanceOf(HTMLTextAreaElement);
    }
    expect(screen.getByLabelText('Report note')).toHaveAttribute('aria-invalid', 'true');

    for (const variant of INPUT_VARIANTS) {
      expect(screen.getByLabelText(`Textarea ${variant}`)).toBeTruthy();
    }
  });
});

describe('design-system gallery variants', () => {
  it('mounts both tab strips with the active address marked', () => {
    render(<ShowcaseComponentsSection />);

    expect(screen.getByRole('tablist', { name: 'Showcase tabs' })).toBeInTheDocument();
    expect(
      screen.getByRole('tablist', { name: 'Showcase tabs, unbordered' }),
    ).toBeInTheDocument();

    const nav = screen.getByRole('navigation', { name: 'Showcase link tabs' });
    const links = within(nav).getAllByRole('link');
    expect(links).toHaveLength(3);
    expect(links[0]).toHaveAttribute('aria-current', 'page');
    expect(links[1]).not.toHaveAttribute('aria-current');

    expect(
      screen.getByRole('navigation', { name: 'Showcase link tabs, unbordered' }),
    ).toBeInTheDocument();
  });

  it('mounts the button states and the anchor size scale', () => {
    render(<ShowcaseComponentsSection />);

    expect(screen.getByRole('button', { name: 'Disabled' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Full width' })).toBeInTheDocument();

    for (const size of BUTTON_SIZES) {
      expect(screen.getByRole('link', { name: `ButtonLink size ${size}` })).toBeTruthy();
    }
  });

  it('mounts the avatar compact and exact-px variants', () => {
    render(<ShowcaseComponentsSection />);

    expect(screen.getByText('compact')).toBeTruthy();
    expect(screen.getByText('px=40')).toBeTruthy();
  });

  it('opens the rows menu with a disabled row and a custom row', async () => {
    render(<ShowcaseComponentsSection />);

    fireEvent.click(screen.getByRole('button', { name: 'Open the rows menu' }));
    const menu = await screen.findByRole('menu', { name: 'Specimen rows' });

    expect(
      within(menu).getByRole('menuitem', { name: /Mark all episodes watched/ }),
    ).toBeDisabled();
    expect(within(menu).getByText(/A custom row through/)).toBeTruthy();
  });

  it('locks every status segment', () => {
    render(<ShowcaseComponentsSection />);

    const locked = screen.getByRole('group', { name: 'Tracking status (locked)' });
    for (const segment of within(locked).getAllByRole('button')) {
      expect(segment).toBeDisabled();
    }
  });

  it('mounts the poster placeholder, the skeleton children and the default error', () => {
    render(<ShowcaseComponentsSection />);

    expect(document.querySelector('[data-showcase-component="media-poster-image"]')).toBeTruthy();
    expect(screen.getByText('Loading the shelf…')).toBeTruthy();
    expect(screen.getByText('You do not have access to this shelf')).toBeTruthy();
  });

  it('disables the multi-line field like the one-line one', () => {
    render(<ShowcaseInputsSection />);

    expect(screen.getByLabelText('Locked note')).toBeDisabled();
  });
});

/** Files in `src/shared/ui` that are not a standalone visual surface, and why. */
const NO_SPECIMEN = new Map([
  ['PageShell', 'the route shell: it owns the page h1 and the page rhythm'],
  ['AuthShell', 'the signed-out shell: a second page frame inside the gallery'],
  ['ServiceWorkerRegistration', 'renders nothing; it registers the worker'],
  ['DropdownItem', 'a menu row: it renders inside Dropdown and is shown by that specimen'],
  ['TabDecoration', 'the tab label fragment: it renders inside Tabs/TabNav specimens'],
  ['HeadingGuard', 'renders its children and asserts the heading count; no surface of its own'],
]);

const toKebab = (name: string): string =>
  name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

/**
 * The other half of "add every component to the showcase": a new primitive must not
 * be able to ship unshown. The scan is the filesystem, not a hand-kept list, so the
 * only way to add a component without a specimen is to also edit the exemption map
 * above — a visible, reviewable act.
 */
describe('design-system gallery coverage', () => {
  const sharedDir = join(process.cwd(), 'src/shared/ui');
  const sharedComponents = readdirSync(sharedDir)
    .filter((file) => file.endsWith('.tsx') && !file.endsWith('.test.tsx'))
    .map((file) => file.replace(/\.tsx$/, ''));

  it('has a specimen for every shared component that renders a surface', () => {
    render(
      <>
        <ShowcaseComponentsSection />
        <ShowcaseInputsSection />
      </>,
    );

    const mounted = new Set(
      [...document.querySelectorAll('[data-showcase-component]')].map((element) =>
        element.getAttribute('data-showcase-component'),
      ),
    );

    const missing = sharedComponents
      .filter((name) => !NO_SPECIMEN.has(name))
      .filter((name) => !mounted.has(toKebab(name)));

    expect(missing, `shared components with no gallery specimen: ${missing.join(', ')}`).toEqual(
      [],
    );
  });

  it('keeps the no-specimen list honest', () => {
    // A renamed or deleted shell would otherwise leave a permanent exemption behind.
    for (const name of NO_SPECIMEN.keys()) {
      expect(sharedComponents, `${name} no longer exists — drop its exemption`).toContain(name);
    }
  });

  it('mounts a link for every ButtonLink variant and tone', () => {
    render(<ShowcaseComponentsSection />);

    for (const variant of BUTTON_VARIANTS) {
      for (const tone of BUTTON_TONES) {
        expect(
          screen.getByRole('link', { name: `ButtonLink ${variant} ${tone}` }),
          `ButtonLink "${variant}/${tone}" has no specimen`,
        ).toBeTruthy();
      }
    }
  });

  it('mounts every status tone and every skeleton radius', () => {
    render(<ShowcaseComponentsSection />);

    const tones = [...document.querySelectorAll('[data-status-tone]')].map((element) =>
      element.getAttribute('data-status-tone'),
    );
    expect(tones.sort()).toEqual([...STATUS_TONES].sort());

    expect(SHOWCASE_SKELETON_RADII.map((entry) => entry.id).sort()).toEqual(
      [...SKELETON_RADII].sort(),
    );
    for (const entry of SHOWCASE_SKELETON_RADII) {
      expect(screen.getByText(entry.label)).toBeTruthy();
    }
  });

  it('opens the real drawer from its trigger and closes on Escape', async () => {
    render(<ShowcaseComponentsSection />);

    // Closed, the drawer is inert: no dialog role, nothing to tab into.
    expect(screen.queryByRole('dialog', { name: 'Drawer specimen' })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Open left' }));
    await waitFor(() =>
      expect(screen.getByRole('dialog', { name: 'Drawer specimen' })).toBeTruthy(),
    );

    fireEvent.keyDown(document, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('wires the error specimen retry to the shared button', () => {
    render(<ShowcaseComponentsSection />);

    expect(screen.getByText('Retries: 0')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(screen.getByText('Retries: 1')).toBeTruthy();
  });

  it('mounts both dropdown alignments with distinct trigger names', () => {
    render(<ShowcaseComponentsSection />);

    expect(screen.getByRole('button', { name: 'Open the start menu' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Open the end menu' })).toBeTruthy();
  });
});
