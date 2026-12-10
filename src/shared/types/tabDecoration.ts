import type { TabItem } from '@/shared/types/tabs';

/**
 * What a tab label draws: the row's data, and whether it is the active one — the
 * flag that decides the icon ink and the counter's fill.
 */
export type TabDecorationProps<T extends string = string> = {
  item: TabItem<T>;
  isActive: boolean;
};
