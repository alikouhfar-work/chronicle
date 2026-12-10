'use client';

import { useState } from 'react';
import type { PersonDetailsBiographyProps } from '@/features/person/types/personDetailsBiography';
import { Button } from '@/shared/ui/Button';

export const PersonDetailsBiography = ({ biography }: PersonDetailsBiographyProps) => {
  const [isBioExpanded, setIsBioExpanded] = useState<boolean>(false);

  return (
    <div className="space-y-2 text-xs leading-relaxed font-normal text-ink-secondary">
      {biography ? (
        <>
          <p className={isBioExpanded ? '' : 'line-clamp-4'}>{biography}</p>
          {biography.length > 280 && (
            <Button
              variant="link"
              onClick={() => setIsBioExpanded(!isBioExpanded)}
              className="block pt-1 text-xs font-semibold"
            >
              {isBioExpanded ? 'Show less' : 'Read full biography...'}
            </Button>
          )}
        </>
      ) : (
        <p className="text-ink-subtle italic">No extended biography recorded for this actor.</p>
      )}
    </div>
  );
};
