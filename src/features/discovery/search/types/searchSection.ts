import type { ReactNode } from 'react';
import type { IconComponent } from '@/shared/types/icon';

export type SearchSectionProps = {
  title: string;
  count: number;
  icon: IconComponent;
  children: ReactNode;
  /** Rendered instead of the grid when the section found nothing. */
  empty: ReactNode;
};
