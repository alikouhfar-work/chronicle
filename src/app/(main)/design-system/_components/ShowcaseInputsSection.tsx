import { IconAt, IconCalendar, IconMail, IconSearch, IconX } from '@tabler/icons-react';
import { Button } from '@/shared/ui/Button';
import { IconButton } from '@/shared/ui/IconButton';
import { Input } from '@/shared/ui/Input';
import { Textarea } from '@/shared/ui/Textarea';
import {
  SHOWCASE_INPUT_SIZES,
  SHOWCASE_INPUT_VARIANTS,
} from '@/app/(main)/design-system/constants';
import { ShowcaseSection } from '@/app/(main)/design-system/_components/ShowcaseSection';
import { ShowcaseSpecimen } from '@/app/(main)/design-system/_components/ShowcaseSpecimen';
import { ShowcaseTextareaVariants } from '@/app/(main)/design-system/_components/ShowcaseTextareaVariants';

/**
 * The field's whole surface: three variants × three sizes, the two slots in every
 * combination, the error state, and the two escape hatches (`className` /
 * `style` for the box, `inputClassName` / `inputStyle` for the native input), then
 * the multi-line sibling on the same box and the same type register.
 *
 * Every field here is a real `Input` / `Textarea`. Nothing is a styled `<input>`
 * standing in for one, because the thing worth reviewing is the component.
 */
export const ShowcaseInputsSection = () => (
  <ShowcaseSection
    id="inputs"
    index="02"
    title="Input & Textarea"
    description="One text field for the whole app: a control box with a prefix slot, a suffix slot, three substrates and three heights. Radius is radius-control — never a pill — and the boundary is line-control in every state, which is the only border that clears 3:1 on all three substrates. The multi-line field shares the box and the type register; only its height comes from the content."
  >
    <div className="grid gap-4 md:grid-cols-3">
      {SHOWCASE_INPUT_VARIANTS.map((variant) => (
        <ShowcaseSpecimen component="input" key={variant.id} label={`Input · ${variant.label}`} note={variant.note}>
          <Input aria-label={`Title, ${variant.label}`} variant={variant.id} placeholder="Title" />
        </ShowcaseSpecimen>
      ))}

      {SHOWCASE_INPUT_SIZES.map((size) => (
        <ShowcaseSpecimen component="input" key={size.id} label={`Input · size ${size.label}`} note={size.note}>
          <Input aria-label={`Title, size ${size.label}`} size={size.id} placeholder="Title" />
        </ShowcaseSpecimen>
      ))}
    </div>

    <div className="grid gap-4 md:grid-cols-2">
      <ShowcaseSpecimen component="input" label="Input · prefix" note="an icon in the leading slot">
        <Input aria-label="Search" prefix={<IconSearch size={15} />} placeholder="Search your library" />
      </ShowcaseSpecimen>

      <ShowcaseSpecimen component="input" label="Input · suffix" note="a unit, a hint — inert by default">
        <Input aria-label="Season" defaultValue="12" suffix={<span className="text-micro">eps</span>} />
      </ShowcaseSpecimen>

      <ShowcaseSpecimen component="input" label="Input · prefix + suffix" note="a handle in, an icon out">
        <Input
          aria-label="Handle"
          prefix={<span className="text-sm text-ink-muted">@</span>}
          suffix={<IconAt size={15} />}
          placeholder="your_handle"
        />
      </ShowcaseSpecimen>

      <ShowcaseSpecimen component="input" label="Input · interactive suffix" note="a real clear button, pointer-events restored">
        <Input
          aria-label="Email"
          defaultValue="demo@chronicle.app"
          prefix={<IconMail size={15} />}
          suffix={
            <IconButton
              type="button"
              aria-label="Clear email"
              variant="ghost"
              tone="neutral"
              size="sm"
              className="text-ink-muted hover:text-ink"
              icon={<IconX size={13} />}
            />
          }
        />
      </ShowcaseSpecimen>

      <ShowcaseSpecimen component="input" label="Input · invalid" note="danger edge + aria-invalid; copy sits outside">
        <div className="space-y-1.5">
          <Input
            aria-label="Release date"
            defaultValue="32 Mar 2024"
            invalid
            prefix={<IconCalendar size={15} />}
            aria-describedby="showcase-date-error"
          />
          <p id="showcase-date-error" className="text-micro text-danger">
            That date does not exist.
          </p>
        </div>
      </ShowcaseSpecimen>

      <ShowcaseSpecimen component="input" label="Input · disabled" note="disabled on the native input; the box follows">
        <Input aria-label="Slug" defaultValue="the-batman" disabled />
      </ShowcaseSpecimen>

      <ShowcaseSpecimen component="input"
        label="Input · className + style"
        note="box escape hatch — a measured width and an accent edge"
      >
        <Input
          aria-label="Year"
          placeholder="1999"
          className="w-40 border-accent-line bg-accent-soft"
          style={{ height: 36 }}
        />
      </ShowcaseSpecimen>

      <ShowcaseSpecimen component="input"
        label="Input · inputClassName + inputStyle"
        note="native-input escape hatch — mono, tracked, uppercase"
      >
        <Input
          aria-label="Episode code"
          placeholder="s02e07"
          inputClassName="font-mono uppercase tracking-label"
          inputStyle={{ fontVariantNumeric: 'tabular-nums' }}
        />
      </ShowcaseSpecimen>
    </div>

    <ShowcaseSpecimen component="input" label="Input · in a form row" note="the size a real settings row uses">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <Input
          aria-label="Public handle"
          className="sm:flex-1"
          prefix={<span className="text-sm text-ink-muted">@</span>}
          placeholder="your_handle"
        />
        <Button
          type="button"
          variant="solid"
          tone="accent"
          size="md"
          className="h-control-lg shrink-0 sm:h-control"
        >
          Save handle
        </Button>
      </div>
    </ShowcaseSpecimen>

    <div className="md:col-span-2">
      <ShowcaseSpecimen component="textarea"
        label="Textarea · sizes"
        note="the same box and type register; height follows rows, not the scale"
      >
        <div className="grid gap-3 sm:grid-cols-3">
          {SHOWCASE_INPUT_SIZES.map((size) => (
            <Textarea
              key={size.id}
              aria-label={`Textarea size ${size.id}`}
              placeholder={size.note}
              rows={2}
              size={size.id}
            />
          ))}
        </div>
      </ShowcaseSpecimen>
    </div>

    <div className="md:col-span-2">
      <ShowcaseSpecimen
        component="textarea"
        label="Textarea · variants"
        note="the same three substrates as the one-line field"
      >
        <ShowcaseTextareaVariants />
      </ShowcaseSpecimen>
    </div>

    <div className="md:col-span-2">
      <ShowcaseSpecimen component="textarea" label="Textarea · invalid" note="same danger boundary as the one-line field">
        <Textarea
          aria-label="Report note"
          placeholder="Anything a moderator should know (optional)"
          rows={2}
          size="sm"
          invalid
        />
      </ShowcaseSpecimen>
    </div>

    <div className="md:col-span-2">
      <ShowcaseSpecimen component="textarea" label="Textarea · disabled" note="disabled on the native control; the box follows, like the one-line field">
        <Textarea
          aria-label="Locked note"
          defaultValue="This note is read-only while the title is unavailable."
          rows={2}
          size="sm"
          disabled
        />
      </ShowcaseSpecimen>
    </div>
  </ShowcaseSection>
);
