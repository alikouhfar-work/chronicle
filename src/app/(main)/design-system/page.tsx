import type { Metadata } from 'next';
import { PageShell } from '@/shared/ui/PageShell';
import { ShowcaseComponentsSection } from '@/app/(main)/design-system/_components/ShowcaseComponentsSection';
import { ShowcaseInputsSection } from '@/app/(main)/design-system/_components/ShowcaseInputsSection';
import { ShowcaseTokensSection } from '@/app/(main)/design-system/_components/ShowcaseTokensSection';

export const metadata: Metadata = {
  title: 'Design system',
  description: 'Every shared component and token in Chronicle, rendered with all of its variants.',
  // An internal gallery: no crawler needs it, and it is behind the session gate.
  robots: { index: false, follow: false },
};

/**
 * The living style guide.
 *
 * Two galleries already existed and neither is this: `design-system/index.html` is
 * the generated *token* sheet (palette, contrast, type, spacing) and its test only
 * knows the token block, so it can never show a component's `invalid` state;
 * `docs/design-system.md` is the written contract. This route is the third thing —
 * the components themselves, mounted and interactive, so a variant is reviewed as
 * it renders rather than as a prose description of how it renders.
 *
 * It is a route rather than a static file on purpose: specimens import the real
 * primitives, so a component that no longer compiles cannot leave a gallery that
 * still shows the old shape.
 */
const DesignSystemPage = () => (
  <PageShell
    eyebrow="Internal"
    title="Design system"
    description="Every shared primitive with the variants it declares, followed by the field's full surface and the geometry tokens underneath both. Nothing here is a re-implementation: each specimen is the component the app ships."
  >
    <div className="space-y-10">
      <ShowcaseComponentsSection />
      <ShowcaseInputsSection />
      <ShowcaseTokensSection />
    </div>
  </PageShell>
);

export default DesignSystemPage;
