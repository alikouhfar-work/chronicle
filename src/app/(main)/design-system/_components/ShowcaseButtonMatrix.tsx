import { Button } from '@/shared/ui/Button';
import {
  SHOWCASE_BUTTON_TONES,
  SHOWCASE_BUTTON_VARIANTS,
} from '@/app/(main)/design-system/constants';

/**
 * The full variant × tone matrix, one row per variant. Every cell is the real
 * `Button`, and the gallery test asserts each one renders — a specimen added to the
 * component but not here would leave a hole the reader cannot see.
 */
export const ShowcaseButtonMatrix = () => (
  <div className="space-y-2">
    {SHOWCASE_BUTTON_VARIANTS.map((variant) => (
      <div key={variant.id} className="flex flex-wrap items-center gap-2">
        <code className="w-16 shrink-0 font-mono text-micro text-ink-subtle">{variant.id}</code>
        {SHOWCASE_BUTTON_TONES.map((tone) => (
          <Button
            key={tone.id}
            variant={variant.id}
            tone={tone.id}
            size="sm"
            aria-label={`Button ${variant.id} ${tone.id}`}
          >
            {tone.label}
          </Button>
        ))}
      </div>
    ))}
  </div>
);
