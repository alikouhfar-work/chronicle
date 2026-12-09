import { IconAlertTriangle, IconSearch, IconStar } from '@tabler/icons-react';
import { ActionButton } from '@/shared/ui/ActionButton';
import { Avatar } from '@/shared/ui/Avatar';
import { BackButton } from '@/shared/ui/BackButton';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Input } from '@/shared/ui/Input';
import { Skeleton } from '@/shared/ui/Skeleton';
import { StatusBadge } from '@/shared/ui/StatusBadge';
import {
  SHOWCASE_AVATAR_SIZES,
  SHOWCASE_STATUSES,
  SHOWCASE_TOASTS,
} from '@/app/(main)/design-system/constants';
import { ShowcaseSection } from '@/app/(main)/design-system/_components/ShowcaseSection';
import { ShowcaseSpecimen } from '@/app/(main)/design-system/_components/ShowcaseSpecimen';
import { ShowcaseTabsSpecimen } from '@/app/(main)/design-system/_components/ShowcaseTabs';
import { ShowcaseToastSpecimen } from '@/app/(main)/design-system/_components/ShowcaseToast';
import { ShowcaseStatusChangeSpecimen } from '@/app/(main)/design-system/_components/ShowcaseStatusChange';
import { ShowcaseConfirmDialogSpecimen } from '@/app/(main)/design-system/_components/ShowcaseConfirmDialog';
import { ShowcaseDropdownSpecimen } from '@/app/(main)/design-system/_components/ShowcaseDropdown';

/**
 * Every specimen below is the real shared primitive — a gallery that re-implements
 * a recipe is a picture of a design system, not a proof of it.
 *
 * The toast section renders `AppToast` directly rather than through the
 * `toastSuccess` helper: the helper portals into `react-hot-toast`'s container,
 * which only exists once the app mounts a `<Toaster />`, so calling it in a static
 * gallery would show nothing at all. The component is the specimen; the helper has
 * its own test.
 */
export const ShowcaseComponentsSection = () => (
  <ShowcaseSection
    id="components"
    index="01"
    title="Components"
    description="Every shared primitive in src/shared/ui, with each variant it declares. Where a component has an explicit variant axis, the axis is read from its own constants file so a new value cannot go missing here."
  >
    <div className="grid gap-4 md:grid-cols-2">
      <ShowcaseSpecimen label="ActionButton · idle" note="the plain button primitive">
        <ActionButton
          icon={<IconStar size={14} />}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-control bg-accent px-5 text-xs font-bold text-on-accent shadow-glow transition-colors hover:bg-accent-bright"
        >
          Mark as watched
        </ActionButton>
      </ShowcaseSpecimen>

      <ShowcaseSpecimen label="ActionButton · isPending" note="swaps the icon for a spinner and disables">
        <ActionButton
          isPending
          icon={<IconStar size={14} />}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-control bg-accent px-5 text-xs font-bold text-on-accent shadow-glow transition-colors hover:bg-accent-bright"
        >
          Saving…
        </ActionButton>
      </ShowcaseSpecimen>

      <ShowcaseSpecimen label="Input · empty" note="prefix slot, one control box">
        <Input
          aria-label="Search titles"
          placeholder="Search titles"
          prefix={<IconSearch size={15} />}
        />
      </ShowcaseSpecimen>

      <ShowcaseSpecimen label="Input · invalid" note="border-danger/40 plus aria-invalid">
        <Input
          aria-label="Reply"
          defaultValue="@someone"
          invalid
          suffix={<span className="text-micro">too long</span>}
        />
      </ShowcaseSpecimen>

      <ShowcaseSpecimen label="Avatar · sizes" note="sm / md / lg / xl — monogram when there is no portrait">
        <div className="flex items-end gap-4">
          {SHOWCASE_AVATAR_SIZES.map((size) => (
            <div key={size.id} className="space-y-1 text-center">
              <Avatar name="Demo Reader" image={null} size={size.id} />
              <p className="text-micro text-ink-subtle">{size.label}</p>
            </div>
          ))}
        </div>
      </ShowcaseSpecimen>

      <ShowcaseSpecimen label="Avatar · hero + presence" note="the account the page is about">
        <div className="flex items-center gap-4">
          <Avatar name="Demo Reader" image={null} size="lg" hero />
          <Avatar name="Ali" image={null} size="lg" presence />
        </div>
      </ShowcaseSpecimen>

      <ShowcaseSpecimen label="StatusBadge · tones" note="rounded-xs + soft fill + dot; never colour alone">
        <div className="flex flex-wrap gap-2">
          {SHOWCASE_STATUSES.map((status) => (
            <StatusBadge key={status.id} tone={status.tone}>
              {status.label}
            </StatusBadge>
          ))}
          <StatusBadge tone="warning">Needs attention</StatusBadge>
          <StatusBadge tone="neutral" dot={false}>
            No dot
          </StatusBadge>
        </div>
      </ShowcaseSpecimen>

      <ShowcaseSpecimen label="Tabs · underline" note="a label on a panel, never a row of pills">
        <ShowcaseTabsSpecimen />
      </ShowcaseSpecimen>

      <ShowcaseSpecimen
        label="StatusChange · tracking states"
        note="the segmented bar at rounded-control, segments at rounded-xs; derived states stay visible but disabled"
      >
        <ShowcaseStatusChangeSpecimen />
      </ShowcaseSpecimen>

      <ShowcaseSpecimen
        label="ConfirmDialog · destructive"
        note="a decision: icon tile, question, one consequence, a ruled footer with one filled-danger confirm"
      >
        <ShowcaseConfirmDialogSpecimen />
      </ShowcaseSpecimen>

      <ShowcaseSpecimen
        label="Dropdown · menu"
        note="a trigger, a panel at rounded-card with rounded-xs rows; arrows, Home/End, Escape, outside click"
      >
        <ShowcaseDropdownSpecimen />
      </ShowcaseSpecimen>

      <ShowcaseSpecimen label="Skeleton" note="an exact box, comparable to the real row">
        <div className="space-y-2">
          <Skeleton className="w-2/3" height={14} />
          <Skeleton className="w-1/2" height={10} />
          <Skeleton height={64} className="rounded-card" />
        </div>
      </ShowcaseSpecimen>

      <ShowcaseSpecimen label="EmptyState" note="the page-level empty surface">
        <EmptyState
          icon={IconSearch}
          title="Nothing tracked yet"
          description="Add a title from discovery and it will show up here."
        />
      </ShowcaseSpecimen>

      <ShowcaseSpecimen label="EmptyState · compact" note="inside popovers and drawers">
        <EmptyState icon={IconSearch} title="No matches" description="Try a shorter query." compact />
      </ShowcaseSpecimen>

      <ShowcaseSpecimen label="BackButton" note="a control on a hairline, naming its real destination">
        <BackButton href="/library" label="Back to library" />
      </ShowcaseSpecimen>

      <ShowcaseSpecimen label="Iconography" note="Tabler icons at 14–16px">
        <div className="flex items-center gap-3 text-ink-muted">
          <IconStar size={14} />
          <IconStar size={16} />
          <IconSearch size={14} />
          <IconSearch size={16} />
          <IconAlertTriangle size={16} className="text-danger" />
        </div>
      </ShowcaseSpecimen>

      <div className="md:col-span-2">
        <ShowcaseSpecimen label="ErrorState" note="retry + a way back; only the digest is exposed">
          <ErrorState
            title="This page could not be loaded"
            description="Your library and reviews are safe — try again, or head back."
            digest="a1b2c3"
            headingLevel="h2"
          />
        </ShowcaseSpecimen>
      </div>

      {/* `AppToast` is viewport-width by design (`w-[calc(100vw-2rem)]`, capped at
          `max-w-sm`): it lives in the page's fixed toaster, so its real size is a
          fraction of the viewport, not of a card. Rendered inline that box is wider
          than the card, and it pushed the route into horizontal overflow at every
          width below `sm` — measured. A block-level scroll region contains it
          without clipping the specimen or pretending the toast is narrower than it
          ships. (A grid track could not: `1fr` resolves against content here.) */}
      {SHOWCASE_TOASTS.map((toast) => (
        <ShowcaseSpecimen
          key={toast.tone}
          label={`AppToast · ${toast.tone}`}
          note={toast.action ? 'with an inline action' : undefined}
        >
          {/* The toast is a viewport-width box by design. `max-w-full` on a plain
              wrapper brings it down to the card's own measure, which is the only
              honest way to show it inline: the alternative — letting it keep 100vw —
              measured 395px inside a 358px card and pushed the whole route sideways. */}
          <div className="w-full min-w-0 max-w-full [&>*]:max-w-full">
            <ShowcaseToastSpecimen toast={toast} />
          </div>
        </ShowcaseSpecimen>
      ))}
    </div>
  </ShowcaseSection>
);
