'use client';

import { useActionState, useState } from 'react';
import { IconAlertCircle, IconCheck, IconLoader2 } from '@tabler/icons-react';
import { updateUsername } from '@/features/user/actions/updateUsername';
import type { UsernameState } from '@/features/user/types';
import { isValidUsername, USERNAME_MAX_LENGTH } from '@/shared/lib/username';
import { Input } from '@/shared/ui/Input';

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
              field collapsed to its line box below `sm`. Size it by the slot, then
              let it grow only once the row is horizontal. */}
          <Input
            id="username"
            name="username"
            value={value}
            onChange={(event) => setValue(event.target.value.toLowerCase())}
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={USERNAME_MAX_LENGTH}
            placeholder="your_handle"
            invalid={Boolean(state.error)}
            aria-describedby="username-hint"
            size="lg"
            className="sm:flex-1"
            prefix={<span aria-hidden className="text-sm text-ink-muted">@</span>}
            inputClassName="text-sm"
          />

          <button
            type="submit"
            disabled={!isValid || isPending}
            className="inline-flex h-control-lg shrink-0 items-center justify-center gap-2 rounded-control bg-accent px-4 text-sm font-semibold text-on-accent shadow-glow transition-colors hover:bg-accent-bright disabled:cursor-not-allowed disabled:opacity-50 sm:h-control"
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
