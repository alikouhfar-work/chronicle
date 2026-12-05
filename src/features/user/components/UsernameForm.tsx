'use client';

import { useActionState, useState } from 'react';
import { IconAlertCircle, IconCheck, IconLoader2 } from '@tabler/icons-react';
import { updateUsername } from '@/features/user/actions/updateUsername';
import type { UsernameState } from '@/features/user/types';
import { isValidUsername, USERNAME_MAX_LENGTH } from '@/shared/lib/username';

import type { UsernameFormProps } from '@/features/user/types/usernameForm';

const initialState: UsernameState = { success: false };

export const UsernameForm = ({ initialUsername }: UsernameFormProps) => {
  const [value, setValue] = useState(initialUsername ?? '');
  const [state, formAction, isPending] = useActionState(updateUsername, initialState);

  const trimmed = value.trim();
  const isValid = isValidUsername(trimmed);

  return (
    <form action={formAction} className="space-y-2">
      <div>
        {/* The card heading above is this field's label, so the visible caption is
            gone — it was the third "Public handle" on the page. The label is kept
            for assistive tech, which needs the input named. */}
        {/* The row's label column states "Public handle" 34px to the left of this
            input, so a visible caption here is the duplicate the page was cleaned
            of. It stays for assistive tech, which needs the field named. */}
        <label htmlFor="username" className="sr-only">
          Public handle
        </label>
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          {/* `flex-1` belongs on the row direction only. In a `flex-col` parent it
              sets `flex-basis: 0%`, which resolves against the *height* — so the
              `h-[42px]` was overridden and the field collapsed to its 18px line
              box below `sm`. Size it explicitly when stacked, and let it grow
              only once the row is horizontal. */}
          <div
            className={`flex h-11 items-center rounded-control border bg-surface-raised/80 transition-colors focus-within:ring-2 sm:h-[42px] sm:flex-1 ${
              state.error
                ? 'border-danger/30 focus-within:border-danger/30 focus-within:ring-danger/30'
                : 'border-line focus-within:border-accent-ink focus-within:ring-accent/40'
            }`}
          >
            <span aria-hidden className="pl-3.5 text-sm text-ink-muted">
              @
            </span>
            <input
              id="username"
              name="username"
              value={value}
              onChange={(event) => setValue(event.target.value.toLowerCase())}
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={USERNAME_MAX_LENGTH}
              placeholder="your_handle"
              aria-invalid={state.error ? true : undefined}
              aria-describedby="username-hint"
              className="h-full w-full min-w-0 bg-transparent pr-3.5 pl-1.5 text-sm text-ink placeholder:text-ink-subtle focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={!isValid || isPending}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-control bg-accent px-4 text-sm font-semibold text-on-accent shadow-glow transition-colors hover:bg-accent-bright disabled:cursor-not-allowed disabled:opacity-50 lg:h-10"
          >
            {isPending ? (
              <IconLoader2 size={15} className="animate-spin motion-reduce:animate-none" />
            ) : (
              <IconCheck size={15} />
            )}
            {isPending ? 'Saving…' : 'Save handle'}
          </button>
        </div>

        {/* Says only what the card description does not: the live value, as you
            type it. The character rule belongs to the card, once. */}
        <p id="username-hint" className="mt-2 text-micro leading-[1.6] text-ink-muted">
          Mentioning{' '}
          <span className="font-semibold text-ink-secondary">@{trimmed || 'handle'}</span> in a
          review links to your profile.
        </p>
      </div>

      {state.error && (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-control border border-danger/30 bg-danger-soft px-3 py-2 text-xs text-danger"
        >
          <IconAlertCircle size={15} className="mt-px shrink-0" />
          <span>{state.error}</span>
        </p>
      )}

      {state.success && (
        <p role="status" className="flex items-center gap-1.5 text-micro font-medium text-success">
          <IconCheck size={14} />
          Handle saved.
        </p>
      )}
    </form>
  );
};
