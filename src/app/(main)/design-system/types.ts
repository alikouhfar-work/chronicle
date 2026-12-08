import type { AvatarSize } from '@/shared/types/avatar';
import type { InputSize, InputVariant } from '@/shared/types/input';

export type StatusTone = 'success' | 'warning' | 'danger' | 'info' | 'accent' | 'neutral';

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
