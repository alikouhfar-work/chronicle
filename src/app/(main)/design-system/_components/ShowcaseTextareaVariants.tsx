import { Textarea } from '@/shared/ui/Textarea';
import { SHOWCASE_INPUT_VARIANTS } from '@/app/(main)/design-system/constants';

/** The multi-line field's substrate axis — the same three variants as `Input`. */
export const ShowcaseTextareaVariants = () => (
  <div className="grid gap-3 sm:grid-cols-3">
    {SHOWCASE_INPUT_VARIANTS.map((variant) => (
      <Textarea
        key={variant.id}
        aria-label={`Textarea ${variant.id}`}
        variant={variant.id}
        placeholder={variant.note}
        rows={2}
      />
    ))}
  </div>
);
