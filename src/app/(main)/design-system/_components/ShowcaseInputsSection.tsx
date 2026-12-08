import { IconAt, IconCalendar, IconMail, IconSearch, IconX } from '@tabler/icons-react';
import { Input } from '@/shared/ui/Input';
import { Textarea } from '@/shared/ui/Textarea';
import {
  SHOWCASE_INPUT_SIZES,
  SHOWCASE_INPUT_VARIANTS,
} from '@/app/(main)/design-system/constants';
import { ShowcaseSection } from '@/app/(main)/design-system/_components/ShowcaseSection';
import { ShowcaseSpecimen } from '@/app/(main)/design-system/_components/ShowcaseSpecimen';

/**
 * The field's whole surface: three variants × three sizes, the two slots in every
 * combination, the error state, and the two escape hatches (`className` /
 * `style` for the box, `inputClassName` / `inputStyle` for the native input).
 *
 * Every field here is a real `Input`. Nothing is a styled `<input>` standing in
 * for one, because the thing worth reviewing is the component.
 */
export const ShowcaseInputsSection = () => (
  <ShowcaseSection
    id="inputs"
    index="02"
    title="Input"
    description="One text field for the whole app: a control box with a prefix slot, a suffix slot, three substrates and three heights. Radius is radius-control — never a pill — and the boundary is line-control in every state, which is the only border that clears 3:1 on all three substrates."
  >
    <div className="grid gap-4 md:grid-cols-3">
      {SHOWCASE_INPUT_VARIANTS.map((variant) => (
        <ShowcaseSpecimen key={variant.id} label={`Input · ${variant.label}`} note={variant.note}>
          <Input aria-label={`Title, ${variant.label}`} variant={variant.id} placeholder="Title" />
        </ShowcaseSpecimen>
      ))}

      {SHOWCASE_INPUT_SIZES.map((size) => (
        <ShowcaseSpecimen key={size.id} label={`Input · size ${size.label}`} note={size.note}>
          <Input aria-label={`Title, size ${size.label}`} size={size.id} placeholder="Title" />
        </ShowcaseSpecimen>
      ))}
    </div>

    <div className="grid gap-4 md:grid-cols-2">
      <ShowcaseSpecimen label="Input · prefix" note="an icon in the leading slot">
        <Input aria-label="Search" prefix={<IconSearch size={15} />} placeholder="Search your library" />
      </ShowcaseSpecimen>

      <ShowcaseSpecimen label="Input · suffix" note="a unit, a hint — inert by default">
        <Input aria-label="Season" defaultValue="12" suffix={<span className="text-micro">eps</span>} />
      </ShowcaseSpecimen>

      <ShowcaseSpecimen label="Input · prefix + suffix" note="a handle in, an icon out">
        <Input
          aria-label="Handle"
          prefix={<span className="text-sm text-ink-muted">@</span>}
          suffix={<IconAt size={15} />}
          placeholder="your_handle"
        />
      </ShowcaseSpecimen>

      <ShowcaseSpecimen label="Input · interactive suffix" note="a real clear button, pointer-events restored">
        <Input
          aria-label="Email"
          defaultValue="demo@chronicle.app"
          prefix={<IconMail size={15} />}
          suffix={
            <button
              type="button"
              aria-label="Clear email"
              className="rounded-pill p-1 text-ink-muted transition-colors hover:text-ink"
            >
              <IconX size={13} />
            </button>
          }
        />
      </ShowcaseSpecimen>

      <ShowcaseSpecimen label="Input · invalid" note="danger edge + aria-invalid; copy sits outside">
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

      <ShowcaseSpecimen label="Input · disabled" note="disabled on the native input; the box follows">
        <Input aria-label="Slug" defaultValue="the-batman" disabled />
      </ShowcaseSpecimen>

      <ShowcaseSpecimen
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

      <ShowcaseSpecimen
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

    <ShowcaseSpecimen label="Input · in a form row" note="the size a real settings row uses">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <Input
          aria-label="Public handle"
          className="sm:flex-1"
          prefix={<span className="text-sm text-ink-muted">@</span>}
          placeholder="your_handle"
        />
        <button
          type="button"
          className="inline-flex h-control-lg shrink-0 items-center justify-center gap-2 rounded-control bg-accent px-4 text-sm font-semibold text-on-accent shadow-glow transition-colors hover:bg-accent-bright sm:h-control"
        >
          Save handle
        </button>
      </div>
    </ShowcaseSpecimen>

    <div className="md:col-span-2">
      <ShowcaseSpecimen label="Textarea" note="the same box, multi-line; height follows rows">
        <Textarea
          aria-label="Private note"
          placeholder="Write a private note — only you can read it."
          rows={3}
          size="lg"
          textareaClassName="text-sm leading-relaxed"
        />
      </ShowcaseSpecimen>
    </div>

    <div className="md:col-span-2">
      <ShowcaseSpecimen label="Textarea · invalid" note="same danger boundary as the one-line field">
        <Textarea
          aria-label="Report note"
          placeholder="Anything a moderator should know (optional)"
          rows={2}
          size="sm"
          invalid
          textareaClassName="text-xs"
        />
      </ShowcaseSpecimen>
    </div>
  </ShowcaseSection>
);
