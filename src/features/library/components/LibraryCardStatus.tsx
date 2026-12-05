import { showStatusConfig } from '@/features/show';
import type { LibraryCardStatusProps } from '@/features/library/types/libraryCardStatus';

export const LibraryCardStatus = ({ status }: LibraryCardStatusProps) => {
  const statusConfig = status && showStatusConfig[status as keyof typeof showStatusConfig];

  if (!statusConfig) return null;

  return (
    <span
      className={`apple-badge border bg-scrim text-micro font-bold tracking-tight backdrop-blur-md ${statusConfig.colors}`}
    >
      {statusConfig.title}
    </span>
  );
};
