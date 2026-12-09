'use client';

import { useState } from 'react';
import { StatusChange } from '@/shared/ui/StatusChange';
import type { StatusChangeOption } from '@/shared/types/statusChange';
import { STATUS_TONE_DOTS } from '@/shared/constants/statusBadge';
import { SHOWCASE_STATUSES } from '@/app/(main)/design-system/constants';

type ShowcaseStatus = (typeof SHOWCASE_STATUSES)[number]['id'];

/**
 * The tracking status control, live: the specimen is the shared component, so the
 * gallery exercises the same segmented bar the library uses rather than a drawing
 * of it. The dots come from the status palette, so a chip and a switcher never
 * disagree about what "dropped" looks like.
 */
export const ShowcaseStatusChangeSpecimen = () => {
  const [value, setValue] = useState<ShowcaseStatus>('WATCHING');

  const options: StatusChangeOption<ShowcaseStatus>[] = SHOWCASE_STATUSES.map((status) => ({
    id: status.id,
    label: status.label,
    dotClassName: STATUS_TONE_DOTS[status.tone],
  }));

  return (
    <StatusChange
      ariaLabel="Tracking status"
      options={options}
      value={value}
      onChange={setValue}
    />
  );
};
