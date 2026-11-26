'use client';

import { isValidElement, type ReactNode } from 'react';

/**
 * Counts `h1` elements written into a page's body.
 *
 * `PageShell` renders the page's only heading, so a body containing an `h1` is a
 * document with two — which is the defect `/settings/profile` shipped: a "Profile"
 * page title and a "Guest" identity header, both level 1.
 *
 * Only host elements are walked. A function component is NOT invoked to see what
 * it would render: doing that during a render would run hooks outside React and
 * fire whatever side effects the component has. The consequence is a known blind
 * spot — an `h1` buried inside a component that `PageShell` merely receives is not
 * counted here. `src/pageContract.test.ts` catches those statically and
 * `npm run design:audit` counts them in the live DOM, which is the number that
 * actually matters.
 */
export const countHeadings = (node: ReactNode): number => {
  if (node === null || node === undefined || typeof node === 'boolean') return 0;
  if (typeof node === 'string' || typeof node === 'number') return 0;
  if (Array.isArray(node)) {
    return node.reduce<number>((total, child) => total + countHeadings(child), 0);
  }
  if (!isValidElement(node)) return 0;

  const element = node as { type: unknown; props: { children?: ReactNode } };
  const own = element.type === 'h1' ? 1 : 0;
  const children = element.props?.children;

  // A component's children are its props, not its output; walking them would
  // still find an inline <h1> passed through, which is the common case.
  return own + countHeadings(children);
};
