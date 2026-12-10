import { TabNav } from '@/shared/ui/TabNav';
import { SHOWCASE_TAB_NAV_ITEMS } from '@/app/(main)/design-system/constants';

/**
 * The link strip: the same `tabClass` as `Tabs`, rendered as addresses with
 * `aria-current="page"`. The library's TV / Movies switch is this exact component,
 * so the gallery mounts it rather than a drawing of an underline row.
 *
 * Text only on purpose — a `TabNavItem` may carry an icon, but an icon is a Client
 * Component reference and this file has to stay a Server Component.
 */
export const ShowcaseTabNavSpecimen = () => (
  <div className="space-y-3">
    <TabNav items={SHOWCASE_TAB_NAV_ITEMS} activeId="series" ariaLabel="Showcase link tabs" />
    <p className="text-micro text-ink-subtle">
      Two addresses, not two pieces of state — anchors, so middle-click and back work; the active
      one is named by <code className="font-mono">aria-current=&quot;page&quot;</code>.
    </p>
    <div className="pt-1">
      <TabNav
        items={SHOWCASE_TAB_NAV_ITEMS}
        activeId="films"
        ariaLabel="Showcase link tabs, unbordered"
        bordered={false}
      />
    </div>
  </div>
);
