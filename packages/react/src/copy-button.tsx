'use client';

import { forwardRef, useEffect, useId, useState } from 'react';
import { Button, type ButtonProps } from './button.js';
import { useTexts } from './language.js';

export const copyButtonTexts = {
  successMessage: 'Copied',
  errorMessage: 'Copy failed. Copy manually.',
  children: 'Copy',
};

export type CopyButtonProps = Omit<ButtonProps, 'type' | 'loading'> & {
  text: string;
  successMessage?: string;
  successDurationMs?: number;
  errorMessage?: string;
};

type Attempt = { text: string; state: 'pending' | 'success' | 'error' };

function useCopy(text: string, successDurationMs = 0) {
  const [attempt, setAttempt] = useState<Attempt>();
  const pending = attempt?.state === 'pending';
  if (attempt && !pending && attempt.text !== text) setAttempt(undefined);

  useEffect(() => {
    if (attempt?.state !== 'success') return;
    if (!Number.isFinite(successDurationMs) || successDurationMs <= 0) return;

    const timer = setTimeout(() => {
      setAttempt((current) => (current === attempt ? undefined : current));
    }, successDurationMs);
    return () => clearTimeout(timer);
  }, [attempt, successDurationMs]);

  async function copy() {
    setAttempt({ text, state: 'pending' });
    try {
      await navigator.clipboard.writeText(text);
      setAttempt({ text, state: 'success' });
    } catch {
      setAttempt({ text, state: 'error' });
    }
  }

  return { state: attempt?.state, pending, copy };
}

export const CopyButton = forwardRef<HTMLButtonElement, CopyButtonProps>(function CopyButton(
  { text, successMessage, successDurationMs, errorMessage, children, onClick, ...props },
  ref,
) {
  const texts = useTexts('CopyButton', copyButtonTexts, { successMessage, errorMessage, children });
  const statusId = useId();
  const { state, pending, copy } = useCopy(text, successDurationMs);
  const ariaDisabled = pending || props['aria-disabled'];
  const description = [props['aria-describedby'], statusId].filter(Boolean).join(' ');

  return (
    <span className="s2g-copy-button">
      <Button
        {...props}
        ref={ref}
        type="button"
        aria-disabled={ariaDisabled}
        aria-busy={pending || props['aria-busy']}
        aria-describedby={description}
        onClick={(event) => {
          if (ariaDisabled === true || ariaDisabled === 'true') return;
          onClick?.(event);
          if (!event.defaultPrevented) void copy();
        }}
      >
        {texts.children}
      </Button>
      <span
        id={statusId}
        role="status"
        aria-atomic="true"
        data-state={state}
        data-success={texts.successMessage}
        data-error={texts.errorMessage}
      >
        <span>
          {state === 'success' && texts.successMessage}
          {state === 'error' && texts.errorMessage}
        </span>
      </span>
    </span>
  );
});
