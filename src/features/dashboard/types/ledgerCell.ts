import type { IconComponent } from '@/shared/types/icon';

export type LedgerCellId = 'series' | 'films' | 'backlog' | 'rewatches';

/**
 * A row of the hero ledger as declared in `constants.ts`: identity and label
 * only. The figure is filled in by `buildLedgerCells` so the table stays static.
 */
export type LedgerRow = {
  id: LedgerCellId;
  label: string;
  icon: IconComponent;
};

/**
 * `warning` is reserved for the backlog, and only while something is owed —
 * paired with the word "Backlog", never carried by colour alone.
 */
export type LedgerCellTone = 'warning';

export type LedgerCell = LedgerRow & {
  value: string;
  hint: string;
  tone?: LedgerCellTone;
};
