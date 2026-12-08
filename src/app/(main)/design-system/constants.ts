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
import type { AvatarSize } from '@/shared/types/avatar';
import type { InputSize, InputVariant } from '@/shared/types/input';
import type { ShowcaseToast } from '@/app/(main)/design-system/types';

/** Every status a tracking chip can carry, and the soft fill that reads with it. */
export const SHOWCASE_STATUSES = [
  { id: 'PLAN_TO_WATCH', label: 'Plan to watch', tone: 'info' },
  { id: 'WATCHING', label: 'Watching', tone: 'accent' },
  { id: 'COMPLETED', label: 'Completed', tone: 'success' },
  { id: 'DROPPED', label: 'Dropped', tone: 'danger' },
] as const;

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
