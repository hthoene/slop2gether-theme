import { forwardRef, useId, useState } from 'react';
import { Button, type ButtonProps } from './button.js';

export type CopyButtonProps = Omit<ButtonProps, 'type' | 'loading'> & {
  text: string;
  successMessage?: string;
  errorMessage?: string;
};

type Attempt = { text: string; state: 'pending' | 'success' | 'error' };

function useCopy(text: string) {
  const [attempt, setAttempt] = useState<Attempt>();
  const pending = attempt?.state === 'pending';
  if (attempt && !pending && attempt.text !== text) setAttempt(undefined);

  async function copy() {
    setAttempt({ text, state: 'pending' });
    try {
      await navigator.clipboard.writeText(text);
      setAttempt({ text, state: 'success' });
    } catch {
      setAttempt({ text, state: 'error' });
    }
  }

  return { state: attempt?.state, copy };
}

export const CopyButton = forwardRef<HTMLButtonElement, CopyButtonProps>(function CopyButton(
  {
    text,
    successMessage = 'Copied',
    errorMessage = 'Copy failed. Copy manually.',
    children = 'Copy',
    onClick,
    ...props
  },
  ref,
) {
  const statusId = useId();
  const { state, copy } = useCopy(text);
  const description = [props['aria-describedby'], statusId].filter(Boolean).join(' ');

  return (
    <span className="s2g-copy-button">
      <Button
        {...props}
        ref={ref}
        type="button"
        loading={state === 'pending'}
        aria-describedby={description}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) void copy();
        }}
      >
        {children}
      </Button>
      <span
        id={statusId}
        role="status"
        aria-atomic="true"
        data-state={state}
        data-success={successMessage}
        data-error={errorMessage}
      >
        <span>
          {state === 'success' && successMessage}
          {state === 'error' && errorMessage}
        </span>
      </span>
    </span>
  );
});
