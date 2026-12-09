import { getShowLifecycle, showLifecycleConfig } from '@/features/show';
import type { ShowLifecycleBadgeProps } from '@/features/library/types/showLifecycleBadge';
import { StatusBadge } from '@/shared/ui/StatusBadge';

export const ShowLifecycleBadge = ({
  status,
  inProduction,
  className,
}: ShowLifecycleBadgeProps) => {
  const lifecycle = getShowLifecycle(status, inProduction);

  if (!lifecycle) {
    if (!status) return null;
    return (
      <StatusBadge tone="neutral" className={className}>
        {status}
      </StatusBadge>
    );
  }

  const config = showLifecycleConfig[lifecycle];

  return (
    <StatusBadge tone={config.tone} className={className}>
      {config.title}
    </StatusBadge>
  );
};
