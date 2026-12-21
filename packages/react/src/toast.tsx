import { forwardRef, useRef } from 'react';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';

export type ToastProps = Omit<ControlProps<'div'>, 'children'> & {
  open: boolean;
  onDismiss: () => void;
  dismissLabel?: string;
  children: string;
};

export const Toast = forwardRef<HTMLDivElement, ToastProps>(function Toast(
  { open, onDismiss, dismissLabel = 'Dismiss message', children, className, ...props },
  ref,
) {
  const previous = useRef<HTMLElement | null>(null);

  function dismiss() {
    previous.current?.focus({ preventScroll: true });
    onDismiss();
  }

  return (
    <div
      {...props}
      ref={ref}
      className={classes('s2g-notice s2g-toast', className)}
      data-open={open}
    >
      <span role="status" aria-atomic="true">
        {open ? children : <span aria-hidden="true">{children}</span>}
      </span>
      <Button
        aria-label={dismissLabel}
        aria-hidden={!open}
        disabled={!open}
        onFocus={({ relatedTarget }) => {
          previous.current = relatedTarget instanceof HTMLElement ? relatedTarget : null;
        }}
        onBlur={() => {
          previous.current = null;
        }}
        onClick={dismiss}
        onKeyDown={(event) => {
          if (event.key !== 'Escape') return;
          event.preventDefault();
          event.stopPropagation();
          dismiss();
        }}
      >
        <svg aria-hidden="true" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5">
          <path d="M3 3l10 10M13 3 3 13" />
        </svg>
      </Button>
    </div>
  );
});
