import { IconArrowRight } from '@tabler/icons-react';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import {
  SHOWCASE_BUTTON_SIZES,
  SHOWCASE_BUTTON_TONES,
  SHOWCASE_BUTTON_VARIANTS,
} from '@/app/(main)/design-system/constants';

/**
 * The anchor twin's full matrix — the same axes as `Button`, because it is the same
 * recipe: `solid/outline/soft/ghost/link` × `accent/neutral/danger`, then the size
 * scale and the two slots (`icon`, `fullWidth`). The last row of the matrix is a
 * link with no box, which is what `variant="link"` means on an anchor too.
 */
export const ShowcaseButtonLinkMatrix = () => (
  <div className="space-y-2">
    {SHOWCASE_BUTTON_VARIANTS.map((variant) => (
      <div key={variant.id} className="flex flex-wrap items-center gap-2">
        <code className="w-16 shrink-0 font-mono text-micro text-ink-subtle">{variant.id}</code>
        {SHOWCASE_BUTTON_TONES.map((tone) => (
          <ButtonLink
            key={tone.id}
            href="/design-system"
            variant={variant.id}
            tone={tone.id}
            size="sm"
            aria-label={`ButtonLink ${variant.id} ${tone.id}`}
          >
            {tone.label}
          </ButtonLink>
        ))}
      </div>
    ))}

    <div className="flex flex-wrap items-center gap-2 pt-1">
      {SHOWCASE_BUTTON_SIZES.map((size) => (
        <ButtonLink
          key={size.id}
          href="/design-system"
          variant="soft"
          tone="neutral"
          size={size.id}
          aria-label={`ButtonLink size ${size.id}`}
        >
          Size {size.id}
        </ButtonLink>
      ))}
      <ButtonLink
        href="/design-system"
        variant="outline"
        tone="neutral"
        size="sm"
        icon={<IconArrowRight size={13} aria-hidden />}
        iconPosition="end"
      >
        With a trailing icon
      </ButtonLink>
      <div className="w-40">
        <ButtonLink href="/design-system" variant="solid" tone="accent" size="sm" fullWidth>
          Full width
        </ButtonLink>
      </div>
    </div>
  </div>
);
