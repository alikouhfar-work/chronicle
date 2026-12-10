import { IconStar } from '@tabler/icons-react';
import { IconButton } from '@/shared/ui/IconButton';
import {
  SHOWCASE_BUTTON_TONES,
  SHOWCASE_ICON_BUTTON_SIZES,
  SHOWCASE_ICON_BUTTON_VARIANTS,
} from '@/app/(main)/design-system/constants';

/** Square, icon-only, no label in the box — the aria-label is the name. */
export const ShowcaseIconButtonMatrix = () => (
  <div className="space-y-2">
    {SHOWCASE_ICON_BUTTON_VARIANTS.map((variant) => (
      <div key={variant.id} className="flex flex-wrap items-center gap-2">
        <code className="w-16 shrink-0 font-mono text-micro text-ink-subtle">{variant.id}</code>
        {SHOWCASE_BUTTON_TONES.map((tone) => (
          <IconButton
            key={tone.id}
            variant={variant.id}
            tone={tone.id}
            icon={<IconStar size={14} aria-hidden />}
            aria-label={`IconButton ${variant.id} ${tone.id}`}
          />
        ))}
      </div>
    ))}

    <div className="flex flex-wrap items-center gap-2 pt-1">
      {SHOWCASE_ICON_BUTTON_SIZES.map((size) => (
        <IconButton
          key={size.id}
          size={size.id}
          icon={<IconStar size={size.id === 'sm' ? 12 : 14} aria-hidden />}
          aria-label={`IconButton size ${size.id}`}
        />
      ))}
      <IconButton size="md" loading icon={<IconStar size={14} />} aria-label="IconButton loading" />
    </div>
  </div>
);
