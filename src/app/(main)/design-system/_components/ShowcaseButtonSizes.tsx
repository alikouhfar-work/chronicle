import { Button } from '@/shared/ui/Button';
import { SHOWCASE_BUTTON_SIZES } from '@/app/(main)/design-system/constants';

/** The size axis, with the loading and icon slots the component declares. */
export const ShowcaseButtonSizes = () => (
  <div className="space-y-3">
    <div className="flex flex-wrap items-center gap-2">
      {SHOWCASE_BUTTON_SIZES.map((size) => (
        <Button key={size.id} size={size.id} aria-label={`Button size ${size.id}`}>
          Save changes
        </Button>
      ))}
    </div>

    <div className="flex flex-wrap items-center gap-2">
      <Button loading>Adding to your library</Button>
      <Button variant="outline" tone="neutral" icon={<span aria-hidden>+</span>}>
        With a leading icon
      </Button>
      <Button variant="ghost" tone="neutral" icon={<span aria-hidden>→</span>} iconPosition="end">
        With a trailing icon
      </Button>
    </div>

    <div className="flex flex-wrap items-center gap-2">
      <Button size="sm" variant="soft" tone="neutral" disabled>
        Disabled
      </Button>
      <Button size="sm" variant="outline" tone="danger" disabled icon={<span aria-hidden>×</span>}>
        Disabled with icon
      </Button>
      <div className="w-44">
        <Button size="sm" variant="solid" tone="accent" fullWidth>
          Full width
        </Button>
      </div>
    </div>
  </div>
);
