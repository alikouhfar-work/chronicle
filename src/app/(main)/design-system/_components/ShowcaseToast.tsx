'use client';

import { AppToast } from '@/shared/ui/AppToast';
import type { ShowcaseToastSpecimenProps } from '@/app/(main)/design-system/types';

/**
 * A client leaf, and it has to be one: `AppToast`'s inline action takes an
 * `onClick`, and a function cannot be passed from the Server Component gallery into
 * a Client Component prop. The gallery is a server route — that is what makes its
 * specimens the app's own components rather than a client re-render of them — so
 * the one specimen that needs a callback is the one component that opts in.
 *
 * Live-verified the hard way: without this split the route threw
 * "Event handlers cannot be passed to Client Component props" and fell straight to
 * its error boundary, while every unit test stayed green.
 */
export const ShowcaseToastSpecimen = ({ toast }: ShowcaseToastSpecimenProps) => (
  <AppToast
    id={`showcase-${toast.tone}`}
    tone={toast.tone}
    title={toast.title}
    message={toast.message}
    action={toast.action ? { label: toast.action, onClick: () => undefined } : undefined}
  />
);
