'use client';

import { useState } from 'react';
import { StatusChange } from '@/shared/ui/StatusChange';
import type { StatusChangeOption } from '@/shared/types/statusChange';
import { STATUS_TONE_DOTS } from '@/shared/constants/statusBadge';
import { SHOWCASE_STATUSES } from '@/app/(main)/design-system/constants';
import type {
  ShowcaseStatusChangeSpecimenProps,
  ShowcaseStatusId,
} from '@/app/(main)/design-system/types';

/**
 * The tracking status control, live: the specimen is the shared component, so the
 * gallery exercises the same segmented bar the library uses rather than a drawing
 * of it. The dots come from the status palette, so a chip and a switcher never
 * disagree about what "dropped" looks like.
 *
 * `derived` shows the two states that are not a value change: a segment that is
 * disabled because something else owns it, and one that is writing.
 */
export const ShowcaseStatusChangeSpecimen = ({
  variant = 'default',
}: ShowcaseStatusChangeSpecimenProps) => {
  const [value, setValue] = useState<ShowcaseStatusId>('WATCHING');

  const options: StatusChangeOption<ShowcaseStatusId>[] = SHOWCASE_STATUSES.map((status) => ({
    id: status.id,
    label: status.label,
    dotClassName: STATUS_TONE_DOTS[status.tone],
  }));

  return (
    <StatusChange
      ariaLabel={
        variant === 'default'
          ? 'Tracking status'
          : variant === 'derived'
            ? 'Tracking status (derived)'
            : 'Tracking status (locked)'
      }
      options={options}
      value={value}
      onChange={setValue}
      disabledIds={variant === 'derived' ? ['DROPPED'] : undefined}
      pendingId={variant === 'derived' ? 'COMPLETED' : null}
      disabled={variant === 'locked'}
    />
  );
};
