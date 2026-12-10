'use client';

import { useState } from 'react';
import { Button } from '@/shared/ui/Button';
import { Drawer } from '@/shared/ui/Drawer';
import { SHOWCASE_DRAWER_SIDES } from '@/app/(main)/design-system/constants';
import type { DrawerSide } from '@/shared/types/drawer';

/**
 * The drawer is modal, so a static specimen would cover the gallery it documents:
 * the three triggers are the specimen and the panel is the real component over it.
 * `side` is an axis — all three are reachable here — and the header demonstrates the
 * optional face, description and footer.
 */
export const ShowcaseDrawerSpecimen = () => {
  const [side, setSide] = useState<DrawerSide | null>(null);
  const [plain, setPlain] = useState(false);
  const open = side !== null;

  const show = (value: DrawerSide, subjectless = false): void => {
    setPlain(subjectless);
    setSide(value);
  };

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {SHOWCASE_DRAWER_SIDES.map((value) => (
          <Button
            key={value}
            type="button"
            size="sm"
            variant="soft"
            tone="neutral"
            onClick={() => show(value)}
            aria-haspopup="dialog"
          >
            Open {value}
          </Button>
        ))}
        <Button
          type="button"
          size="sm"
          variant="outline"
          tone="neutral"
          onClick={() => show('left', true)}
          aria-haspopup="dialog"
        >
          Open plain
        </Button>
      </div>
      <p className="mt-2 text-micro text-ink-subtle">
        Docked left by default; Escape or the scrim closes it and focus returns here.
      </p>

      <Drawer
        open={open}
        onClose={() => setSide(null)}
        side={side ?? 'left'}
        label="Drawer specimen"
        title={plain ? 'Filters' : 'Drawer'}
        description={plain ? undefined : 'A side panel with a subject'}
        faceName={plain ? undefined : 'Demo Reader'}
        footer={
          plain ? undefined : (
            <>
              <span>3 accounts</span>
              <span className="ml-auto">2 follow you back</span>
            </>
          )
        }
      >
        <div className="space-y-3 p-4">
          {[1, 2, 3].map((row) => (
            <div key={row} className="flex items-center gap-3">
              <span className="size-8 shrink-0 rounded-pill bg-accent-bright/20" aria-hidden />
              <span className="min-w-0 flex-1 space-y-1.5">
                <span className="block h-3 w-2/3 rounded-xs bg-surface-soft" />
                <span className="block h-2.5 w-1/3 rounded-xs bg-surface-strong" />
              </span>
            </div>
          ))}
        </div>
      </Drawer>
    </>
  );
};
