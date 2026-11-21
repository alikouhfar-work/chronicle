export type RewatchHistoryFooterProps = {
  customDate: string;
  onCustomDateChange: (value: string) => void;
  onAdd: () => void;
  disabled: boolean;
  adding: boolean;
  loading: boolean;
  error: string | null;
};
