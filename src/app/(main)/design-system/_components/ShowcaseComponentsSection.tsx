import { IconAlertTriangle, IconSearch, IconStar } from '@tabler/icons-react';
import { Avatar } from '@/shared/ui/Avatar';
import { BackButton } from '@/shared/ui/BackButton';
import { Button } from '@/shared/ui/Button';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Input } from '@/shared/ui/Input';
import { Skeleton } from '@/shared/ui/Skeleton';
import { StatusBadge } from '@/shared/ui/StatusBadge';
import { STATUS_TONES } from '@/shared/constants/statusBadge';
import {
  SHOWCASE_AVATAR_SIZES,
  SHOWCASE_TOASTS,
} from '@/app/(main)/design-system/constants';
import { ShowcaseSection } from '@/app/(main)/design-system/_components/ShowcaseSection';
import { ShowcaseSpecimen } from '@/app/(main)/design-system/_components/ShowcaseSpecimen';
import { ShowcaseButtonMatrix } from '@/app/(main)/design-system/_components/ShowcaseButtonMatrix';
import { ShowcaseButtonSizes } from '@/app/(main)/design-system/_components/ShowcaseButtonSizes';
import { ShowcaseButtonLinkMatrix } from '@/app/(main)/design-system/_components/ShowcaseButtonLinks';
import { ShowcaseIconButtonMatrix } from '@/app/(main)/design-system/_components/ShowcaseIconButtons';
import { ShowcaseSkeletonRadii } from '@/app/(main)/design-system/_components/ShowcaseSkeletonRadii';
import { ShowcaseTabsSpecimen } from '@/app/(main)/design-system/_components/ShowcaseTabs';
import { ShowcaseTabNavSpecimen } from '@/app/(main)/design-system/_components/ShowcaseTabNav';
import { ShowcasePosterSpecimen } from '@/app/(main)/design-system/_components/ShowcasePoster';
import { ShowcaseToastSpecimen } from '@/app/(main)/design-system/_components/ShowcaseToast';
import { ShowcaseStatusChangeSpecimen } from '@/app/(main)/design-system/_components/ShowcaseStatusChange';
import { ShowcaseConfirmDialogSpecimen } from '@/app/(main)/design-system/_components/ShowcaseConfirmDialog';
import { ShowcaseDropdownSpecimen, ShowcaseDropdownStates } from '@/app/(main)/design-system/_components/ShowcaseDropdown';
import { ShowcaseDrawerSpecimen } from '@/app/(main)/design-system/_components/ShowcaseDrawer';
import { ShowcaseErrorRetry } from '@/app/(main)/design-system/_components/ShowcaseErrorRetry';

const BADGE_LABELS: Record<(typeof STATUS_TONES)[number], string> = {
  neutral: 'Neutral',
  accent: 'Accent',
  success: 'Success',
  warning: 'Warning',
  danger: 'Danger',
  info: 'Info',
};

/**
 * Every specimen below is the real shared primitive — a gallery that re-implements
 * a recipe is a picture of a design system, not a proof of it.
 *
 * The `component` marker is not decoration: `showcase.test.tsx` scans
 * `src/shared/ui` and fails when a component has no specimen, so a new primitive
 * cannot ship unseen. Three files are exempt and named in that test: the two page
 * shells (a second page frame inside the gallery would nest an `h1` and a `main`)
 * and `ServiceWorkerRegistration`, which renders nothing.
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
      <ShowcaseSpecimen
        component="button"
        label="Button · variants × tones"
        note="solid / outline / soft / ghost / link across accent / neutral / danger"
      >
        <ShowcaseButtonMatrix />
      </ShowcaseSpecimen>

      <ShowcaseSpecimen
        component="button"
        label="Button · sizes, loading, icons"
        note="sm 32px, md 40 → 44px, lg 44px — the same three axes as Input"
      >
        <ShowcaseButtonSizes />
      </ShowcaseSpecimen>

      <ShowcaseSpecimen
        component="button-link"
        label="ButtonLink · variants × tones"
        note="the anchor twin — same recipe, so a link keeps open-in-new-tab"
      >
        <ShowcaseButtonLinkMatrix />
      </ShowcaseSpecimen>

      <ShowcaseSpecimen
        component="icon-button"
        label="IconButton · square, no label"
        note="28 / 32 / 40px; an icon-only control, named by aria-label"
      >
        <ShowcaseIconButtonMatrix />
      </ShowcaseSpecimen>

      <ShowcaseSpecimen component="input" label="Input · empty" note="prefix slot, one control box">
        <Input
          aria-label="Search titles"
          placeholder="Search titles"
          prefix={<IconSearch size={15} />}
        />
      </ShowcaseSpecimen>

      <ShowcaseSpecimen
        component="input"
        label="Input · invalid"
        note="border-danger/40 plus aria-invalid"
      >
        <Input
          aria-label="Reply"
          defaultValue="@someone"
          invalid
          suffix={<span className="text-micro">too long</span>}
        />
      </ShowcaseSpecimen>

      <ShowcaseSpecimen
        component="avatar"
        label="Avatar · sizes"
        note="sm / md / lg / xl — monogram when there is no portrait"
      >
        <div className="flex items-end gap-4">
          {SHOWCASE_AVATAR_SIZES.map((size) => (
            <div key={size.id} className="space-y-1 text-center">
              <Avatar name="Demo Reader" image={null} size={size.id} />
              <p className="text-micro text-ink-subtle">{size.label}</p>
            </div>
          ))}
        </div>
      </ShowcaseSpecimen>

      <ShowcaseSpecimen
        component="avatar"
        label="Avatar · hero, presence, image"
        note="the account the page is about; a portrait when there is one"
      >
        <div className="flex items-center gap-4">
          <Avatar name="Demo Reader" image={null} size="lg" hero />
          <Avatar name="Ali" image={null} size="lg" presence />
          <Avatar name="Chronicle" image="/icons/logo.png" size="lg" />
        </div>
      </ShowcaseSpecimen>

      <ShowcaseSpecimen
        component="avatar"
        label="Avatar · compact, exact px"
        note="one initial for a tile too small for a pair; px pins a measured portrait"
      >
        <div className="flex items-end gap-4">
          <div className="space-y-1 text-center">
            <Avatar name="Demo Reader" image={null} size="sm" compact />
            <p className="text-micro text-ink-subtle">compact</p>
          </div>
          <div className="space-y-1 text-center">
            <Avatar name="Demo Reader" image={null} size="md" compact />
            <p className="text-micro text-ink-subtle">compact, md</p>
          </div>
          <div className="space-y-1 text-center">
            <Avatar name="Ali" image={null} px={40} />
            <p className="text-micro text-ink-subtle">px=40</p>
          </div>
        </div>
      </ShowcaseSpecimen>

      <ShowcaseSpecimen
        component="status-badge"
        label="StatusBadge · tones"
        note="rounded-xs + soft fill + dot; never colour alone"
      >
        <div className="flex flex-wrap items-center gap-2">
          {STATUS_TONES.map((tone) => (
            <span key={tone} data-status-tone={tone}>
              <StatusBadge tone={tone}>{BADGE_LABELS[tone]}</StatusBadge>
            </span>
          ))}
          <StatusBadge tone="neutral" dot={false}>
            No dot
          </StatusBadge>
        </div>
      </ShowcaseSpecimen>

      <ShowcaseSpecimen
        component="tabs"
        label="Tabs · stateful"
        note="a label on a panel, never a row of pills; icon, count and dot variants"
      >
        <ShowcaseTabsSpecimen />
      </ShowcaseSpecimen>

      <ShowcaseSpecimen
        component="tabs"
        label="Tabs · unbordered"
        note="bordered={false} — a toolbar strip inside a card that already has an edge"
      >
        <ShowcaseTabsSpecimen bordered={false} />
      </ShowcaseSpecimen>

      <ShowcaseSpecimen
        component="tabs"
        label="TabNav · links"
        note="the same strip as addresses: aria-current, middle-click and back all work"
      >
        <ShowcaseTabNavSpecimen />
      </ShowcaseSpecimen>

      <ShowcaseSpecimen
        component="status-change"
        label="StatusChange · tracking states"
        note="the segmented bar at rounded-control, segments at rounded-xs"
      >
        <ShowcaseStatusChangeSpecimen />
      </ShowcaseSpecimen>

      <ShowcaseSpecimen
        component="status-change"
        label="StatusChange · derived + pending"
        note="a derived state stays visible but disabled; a write in flight shows a spinner"
      >
        <ShowcaseStatusChangeSpecimen variant="derived" />
      </ShowcaseSpecimen>

      <ShowcaseSpecimen
        component="status-change"
        label="StatusChange · locked"
        note="disabled — every segment is inert while another write owns the row"
      >
        <ShowcaseStatusChangeSpecimen variant="locked" />
      </ShowcaseSpecimen>

      <ShowcaseSpecimen
        component="confirm-dialog"
        label="ConfirmDialog · destructive"
        note="a decision: icon tile, question, one consequence, a ruled footer with one filled-danger confirm"
      >
        <ShowcaseConfirmDialogSpecimen />
      </ShowcaseSpecimen>

      <ShowcaseSpecimen
        component="confirm-dialog"
        label="ConfirmDialog · with detail"
        note="the children slot carries what the action also removes, above the footer"
      >
        <ShowcaseConfirmDialogSpecimen variant="detail" />
      </ShowcaseSpecimen>

      <ShowcaseSpecimen
        component="dropdown"
        label="Dropdown · menu"
        note="a trigger, a panel at rounded-card with rounded-xs rows; arrows, Home/End, Escape, outside click"
      >
        <ShowcaseDropdownSpecimen />
      </ShowcaseSpecimen>

      <ShowcaseSpecimen
        component="dropdown"
        label="Dropdown · align end"
        note="the same panel docked to the trigger's right edge"
      >
        <ShowcaseDropdownSpecimen align="end" />
      </ShowcaseSpecimen>

      <ShowcaseSpecimen
        component="dropdown"
        label="Dropdown · rows"
        note="a disabled row, a danger row, and a custom row through children"
      >
        <ShowcaseDropdownStates />
      </ShowcaseSpecimen>

      <ShowcaseSpecimen
        component="skeleton"
        label="Skeleton · radius"
        note="the corner of the box it replaces: xs / control / pill / none"
      >
        <ShowcaseSkeletonRadii />
      </ShowcaseSpecimen>

      <ShowcaseSpecimen component="skeleton" label="Skeleton · measured boxes" note="an exact box, comparable to the real row">
        <div className="space-y-2">
          <Skeleton className="w-2/3" height={14} />
          <Skeleton className="w-1/2" height={10} />
          <Skeleton height={64} className="rounded-card" />
        </div>
      </ShowcaseSpecimen>

      <ShowcaseSpecimen
        component="skeleton"
        label="Skeleton · children + minHeight"
        note="minHeight for a block that grows; children render inside the pulsing box"
      >
        <Skeleton minHeight={72} radius="control" className="grid place-items-center">
          <span className="text-micro text-ink-subtle">Loading the shelf…</span>
        </Skeleton>
      </ShowcaseSpecimen>

      <ShowcaseSpecimen component="empty-state" label="EmptyState" note="the page-level empty surface">
        <EmptyState
          icon={IconSearch}
          title="Nothing tracked yet"
          description="Add a title from discovery and it will show up here."
        />
      </ShowcaseSpecimen>

      <ShowcaseSpecimen component="empty-state" label="EmptyState · compact" note="inside popovers and drawers">
        <EmptyState icon={IconSearch} title="No matches" description="Try a shorter query." compact />
      </ShowcaseSpecimen>

      <ShowcaseSpecimen
        component="empty-state"
        label="EmptyState · with an action"
        note="one primary control under the copy"
      >
        <EmptyState
          icon={IconSearch}
          title="Nothing tracked yet"
          description="Add a title from discovery and it will show up here."
          action={
            <Button variant="solid" tone="accent" size="sm" icon={<IconStar size={14} />}>
              Add a title
            </Button>
          }
        />
      </ShowcaseSpecimen>

      <ShowcaseSpecimen
        component="empty-state"
        label="EmptyState · title only"
        note="description and action are optional; the title carries the sentence"
      >
        <EmptyState icon={IconSearch} title="No reviews yet" />
      </ShowcaseSpecimen>

      <ShowcaseSpecimen component="back-button" label="BackButton" note="a control on a hairline, naming its real destination">
        <BackButton href="/library" label="Back to library" />
      </ShowcaseSpecimen>

      <ShowcaseSpecimen
        component="drawer"
        label="Drawer · sides"
        note="left / right / bottom; the trigger is the specimen, the panel is the real component"
      >
        <ShowcaseDrawerSpecimen />
      </ShowcaseSpecimen>

      <ShowcaseSpecimen
        component="error-state"
        label="ErrorState"
        note="retry + a way back; only the digest is exposed"
      >
        <ErrorState
          title="This page could not be loaded"
          description="Your library and reviews are safe — try again, or head back."
          digest="a1b2c3"
          headingLevel="h2"
        />
      </ShowcaseSpecimen>

      <div className="md:col-span-2">
        <ShowcaseSpecimen
          component="error-state"
          label="ErrorState · retry + back"
          note="the error boundary's reset, wired to the shared button"
        >
          <ShowcaseErrorRetry />
        </ShowcaseSpecimen>
      </div>

      <ShowcaseSpecimen
        component="error-state"
        label="ErrorState · default"
        note="no retry, no digest, no way back — the copy alone carries the failure"
      >
        <ErrorState
          title="You do not have access to this shelf"
          description="Ask the owner to make their library public, or head back to your own."
          headingLevel="h2"
        />
      </ShowcaseSpecimen>

      <ShowcaseSpecimen
        component="media-poster-image"
        label="MediaPosterImage · placeholder"
        note="a sized 2:3 box; the title-derived gradient is the no-artwork state"
      >
        <ShowcasePosterSpecimen />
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
          component="app-toast"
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
