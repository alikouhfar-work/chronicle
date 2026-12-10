import type { ReactNode } from 'react';
import type { SHOWCASE_STATUSES } from '@/app/(main)/design-system/constants';
import type { AvatarSize } from '@/shared/types/avatar';
import type { DropdownProps } from '@/shared/types/dropdown';
import type { InputSize, InputVariant } from '@/shared/types/input';
import type { StatusTone } from '@/shared/types/statusBadge';

/** One input variant's gallery entry: the prop value, its label and its rule. */
export type ShowcaseInputVariant = {
  id: InputVariant;
  label: string;
  note: string;
};

export type ShowcaseInputSize = {
  id: InputSize;
  label: string;
  note: string;
};

export type ShowcaseAvatarSize = {
  id: AvatarSize;
  label: string;
};

export type ShowcaseStatus = {
  id: string;
  label: string;
  tone: StatusTone;
};

export type ShowcaseToast = {
  tone: 'success' | 'error' | 'info';
  title: string;
  message: string;
  action?: string;
};

/** The three ids the stateful `Tabs` specimen switches between. */
export type ShowcaseTab = 'series' | 'films' | 'watchlist';

/** The three addresses the `TabNav` specimen renders. */
export type ShowcaseNav = 'series' | 'films' | 'watchlist';

/** Every id `SHOWCASE_STATUSES` carries, derived so a new row fails `tsc` here. */
export type ShowcaseStatusId = (typeof SHOWCASE_STATUSES)[number]['id'];

/** One section of the gallery: a numbered heading, a one-line rule, its specimens. */
export type ShowcaseSectionProps = {
  id: string;
  index: string;
  title: string;
  description: string;
  children: ReactNode;
};

export type ShowcaseSpecimenProps = {
  label: string;
  /** Why the variant exists — one line, not a paragraph. */
  note?: string;
  /**
   * The shared component this specimen proves, in kebab-case (`button`,
   * `status-change`). The gallery test scans `src/shared/ui` and fails when a
   * component has no specimen, so this attribute is the link between the two.
   */
  component?: string;
  children: ReactNode;
};

/** `bordered` is the strip's hairline axis: on by default, off inside a toolbar. */
export type ShowcaseTabsSpecimenProps = {
  bordered?: boolean;
};

/** The status switch's three gallery states: live, derived + pending, locked. */
export type ShowcaseStatusChangeSpecimenProps = {
  variant?: 'default' | 'derived' | 'locked';
};

/** The confirm trigger's two shapes: destructive alone, or with a detail block. */
export type ShowcaseConfirmDialogSpecimenProps = {
  variant?: 'destructive' | 'detail';
};

/** Which edge of the trigger the dropdown panel docks to. */
export type ShowcaseDropdownSpecimenProps = {
  align?: NonNullable<DropdownProps['align']>;
};

/** The copy one toast specimen renders. */
export type ShowcaseToastSpecimenProps = {
  toast: ShowcaseToast;
};
