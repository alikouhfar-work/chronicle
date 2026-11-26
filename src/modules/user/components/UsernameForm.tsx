'use client';

import { useActionState, useState } from 'react';
import { IconAlertCircle, IconCheck, IconLoader2 } from '@tabler/icons-react';
import { updateUsername } from '@/modules/user/actions/updateUsername';
import type { UsernameState } from '@/modules/user/types';
import { isValidUsername, USERNAME_MAX_LENGTH } from '@/shared/lib/username';

import type { UsernameFormProps } from '@/modules/user/types/usernameForm';

const initialState: UsernameState = { success: false };

export const UsernameForm = ({ initialUsername }: UsernameFormProps) => {
  const [value, setValue] = useState(initialUsername ?? '');
  const [state, formAction, isPending] = useActionState(updateUsername, initialState);

  const trimmed = value.trim();
  const isValid = isValidUsername(trimmed);

  return (
    <form action={formAction} className="space-y-3">
      <div>
        <label htmlFor="username" className="mb-1.5 block text-xs font-semibold text-ink-secondary">
          Public handle
        </label>
        <div
          className={`flex items-center rounded-control border bg-surface-raised/80 transition-colors focus-within:ring-2 ${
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
            className="min-h-11 w-full bg-transparent px-2 py-2.5 pr-3.5 text-base text-ink placeholder:text-ink-subtle focus:outline-none sm:text-sm"
          />
        </div>
        <p id="username-hint" className="mt-1.5 text-xs text-ink-muted">
          People can mention you with{' '}
          <span className="font-semibold text-ink-secondary">@{trimmed || 'handle'}</span>.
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
        <p
          role="status"
          className="flex items-center gap-1.5 text-xs font-medium text-success"
        >
          <IconCheck size={14} />
          Handle saved.
        </p>
      )}

      <button
        type="submit"
        disabled={!isValid || isPending}
        className="inline-flex min-h-11 items-center gap-2 rounded-control bg-accent px-5 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-bright disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending ? (
          <IconLoader2 size={16} className="animate-spin" />
        ) : (
          <IconCheck size={16} />
        )}
        {isPending ? 'Saving…' : 'Save handle'}
      </button>
    </form>
  );
};
