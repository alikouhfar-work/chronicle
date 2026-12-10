/**
 * Showcase catalogue.
 *
 * The `/design-system` gallery renders every shared component and every variant
 * it declares. The variant lists here mirror the components' own unions by
 * `satisfies`, so a variant added to a component without a gallery entry fails
 * `tsc` instead of shipping an undocumented state.
 *
 * Nothing in this file is product copy: it is specimen text, which is why it lives
 * with the constants and not in a component.
 */
import {
  IconBookmark,
  IconCheck,
  IconDeviceTv,
  IconMovie,
  IconStar,
  IconTrash,
} from '@tabler/icons-react';
import { STATUS_TONES } from '@/shared/constants/statusBadge';
import type { AvatarSize } from '@/shared/types/avatar';
import type { ButtonSize, ButtonTone, ButtonVariant, IconButtonSize } from '@/shared/types/button';
import type { DrawerSide } from '@/shared/types/drawer';
import type { InputSize, InputVariant } from '@/shared/types/input';
import type { SkeletonRadius } from '@/shared/types/skeleton';
import type { TabItem, TabNavItem } from '@/shared/types/tabs';
import type { ShowcaseNav, ShowcaseTab, ShowcaseToast } from '@/app/(main)/design-system/types';

/** Every status a tracking chip can carry, and the soft fill that reads with it. */
export const SHOWCASE_STATUSES = [
  { id: 'PLAN_TO_WATCH', label: 'Plan to watch', tone: 'info' },
  { id: 'WATCHING', label: 'Watching', tone: 'accent' },
  { id: 'COMPLETED', label: 'Completed', tone: 'success' },
  { id: 'DROPPED', label: 'Dropped', tone: 'danger' },
] as const;

/** The visible label for each tone: the chip is named in words, never colour alone. */
export const SHOWCASE_BADGE_LABELS: Record<(typeof STATUS_TONES)[number], string> = {
  neutral: 'Neutral',
  accent: 'Accent',
  success: 'Success',
  warning: 'Warning',
  danger: 'Danger',
  info: 'Info',
};

export const SHOWCASE_INPUT_VARIANTS = [
  { id: 'default', label: 'default', note: 'sunken well on a canvas or card' },
  { id: 'raised', label: 'raised', note: 'on a popover, dialog or drawer' },
  { id: 'soft', label: 'soft', note: 'translucent, in a toolbar row' },
] as const satisfies readonly { id: InputVariant; label: string; note: string }[];

export const SHOWCASE_INPUT_SIZES = [
  { id: 'sm', label: 'sm', note: '32px — dense, mouse only' },
  { id: 'md', label: 'md', note: '44 → 40px — the default' },
  { id: 'lg', label: 'lg', note: '44px — the touch floor' },
] as const satisfies readonly { id: InputSize; label: string; note: string }[];

export const SHOWCASE_AVATAR_SIZES = [
  { id: 'sm', label: 'sm' },
  { id: 'md', label: 'md' },
  { id: 'lg', label: 'lg' },
  { id: 'xl', label: 'xl' },
] as const satisfies readonly { id: AvatarSize; label: string }[];

/** The button's three axes, each mirroring the component's own union. */
export const SHOWCASE_BUTTON_VARIANTS = [
  { id: 'solid', label: 'solid', note: 'the one primary action on a surface' },
  { id: 'outline', label: 'outline', note: 'hairline edge, label carries the weight' },
  { id: 'soft', label: 'soft', note: 'translucent fill for toolbars' },
  { id: 'ghost', label: 'ghost', note: 'no resting surface; appears on hover' },
  { id: 'link', label: 'link', note: 'inline text, no box' },
] as const satisfies readonly { id: ButtonVariant; label: string; note: string }[];

export const SHOWCASE_BUTTON_TONES = [
  { id: 'accent', label: 'Accent', note: 'the product action colour' },
  { id: 'neutral', label: 'Neutral', note: 'ink on surface' },
  { id: 'danger', label: 'Danger', note: 'destructive' },
] as const satisfies readonly { id: ButtonTone; label: string; note: string }[];

export const SHOWCASE_BUTTON_SIZES = [
  { id: 'sm', label: 'sm', note: '32px — dense rows' },
  { id: 'md', label: 'md', note: '40 → 44px — the default' },
  { id: 'lg', label: 'lg', note: '44px — the touch floor' },
] as const satisfies readonly { id: ButtonSize; label: string; note: string }[];

/** `link` is not an icon-button shape: an inline text button has no box to square. */
export const SHOWCASE_ICON_BUTTON_VARIANTS = [
  { id: 'solid', label: 'solid' },
  { id: 'outline', label: 'outline' },
  { id: 'soft', label: 'soft' },
  { id: 'ghost', label: 'ghost' },
] as const satisfies readonly { id: Exclude<ButtonVariant, 'link'>; label: string }[];

export const SHOWCASE_ICON_BUTTON_SIZES = [
  { id: 'sm', label: 'sm', note: '28px — inside a row' },
  { id: 'md', label: 'md', note: '32px — page toolbar' },
  { id: 'lg', label: 'lg', note: '40px — standalone control' },
] as const satisfies readonly { id: IconButtonSize; label: string; note: string }[];

/** Mirrors `SKELETON_RADII`: the stub's corner must be the corner it replaces. */
export const SHOWCASE_SKELETON_RADII = [
  { id: 'xs', label: 'xs — a text line' },
  { id: 'control', label: 'control — a button or field' },
  { id: 'pill', label: 'pill — an avatar or counter' },
  { id: 'none', label: 'none — a tab or a rule' },
] as const satisfies readonly { id: SkeletonRadius; label: string }[];

/** The stateful strip: an icon with a count, a count at zero, and a status dot. */
export const SHOWCASE_TAB_ITEMS: readonly TabItem<ShowcaseTab>[] = [
  { id: 'series', label: 'Series', icon: IconDeviceTv, count: 6 },
  { id: 'films', label: 'Films', icon: IconMovie, count: 0 },
  { id: 'watchlist', label: 'Watchlist', icon: IconBookmark, dotClassName: 'bg-warning' },
];

/** The same three as addresses, so middle-click and back work like any link row. */
export const SHOWCASE_TAB_NAV_ITEMS: readonly TabNavItem<ShowcaseNav>[] = [
  { id: 'series', label: 'Series', href: '/design-system?tab=series', count: 6 },
  { id: 'films', label: 'Films', href: '/design-system?tab=films', count: 0 },
  {
    id: 'watchlist',
    label: 'Watchlist',
    href: '/design-system?tab=watchlist',
    dotClassName: 'bg-warning',
  },
];

/** Menu rows without `onSelect`: each mount supplies the handler from its own state. */
export const SHOWCASE_DROPDOWN_ITEMS = [
  { id: 'track', label: 'Track this title', icon: IconStar },
  { id: 'watched', label: 'Mark all episodes watched', icon: IconCheck },
  { id: 'delete', label: 'Delete from library', icon: IconTrash, tone: 'danger' as const },
];

/** The drawer's three docks, in the order the gallery opens them. */
export const SHOWCASE_DRAWER_SIDES: readonly DrawerSide[] = ['left', 'right', 'bottom'];

/** Copy for the toast specimens; the tone is what varies, not the words. */
export const SHOWCASE_TOASTS: readonly ShowcaseToast[] = [
  {
    tone: 'success',
    title: 'Added to your library',
    message: 'Arrival is now tracked.',
    action: 'Undo',
  },
  {
    tone: 'error',
    title: 'Something went wrong',
    message: 'The rating could not be saved.',
  },
  {
    tone: 'info',
    title: 'Heads up',
    message: 'Trending is refreshed every Monday and Thursday.',
  },
];

/** The type scale, exactly as `docs/design-system.md` §2 declares it. */
export const SHOWCASE_TYPE_SCALE = [
  { token: 'text-micro', className: 'text-micro', size: '11px', use: 'chips, counters' },
  { token: 'text-xs', className: 'text-xs', size: '12px', use: 'metadata' },
  { token: 'text-sm', className: 'text-sm', size: '14px', use: 'body in panels' },
  { token: 'text-base', className: 'text-base', size: '16px', use: 'body, inputs' },
  { token: 'text-lg', className: 'text-lg', size: '18px', use: 'section lead' },
  { token: 'text-xl', className: 'text-xl', size: '20px', use: 'card titles' },
  { token: 'text-2xl', className: 'text-2xl', size: '24px', use: 'sub-sections' },
] as const;

export const SHOWCASE_RADII = [
  { token: 'radius-xs', className: 'rounded-xs', size: '8px', use: 'inner tiles' },
  { token: 'radius-control', className: 'rounded-control', size: '12px', use: 'inputs, buttons' },
  { token: 'radius-card', className: 'rounded-card', size: '16px', use: 'cards, dialogs' },
  { token: 'radius-pill', className: 'rounded-pill', size: 'full', use: 'badges, avatars' },
] as const;

export const SHOWCASE_CONTROL_HEIGHTS = [
  { token: 'h-control-sm', className: 'h-control-sm', size: '32px' },
  { token: 'h-control', className: 'h-control', size: '40px' },
  { token: 'h-control-lg', className: 'h-control-lg', size: '44px' },
] as const;
