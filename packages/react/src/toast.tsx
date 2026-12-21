import { forwardRef, useRef } from 'react';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';

export type ToastProps = Omit<ControlProps<'div'>, 'children'> & {
  open: boolean;
  onDismiss: () => void;
  dismissLabel?: string;
  action?: { label: string; onClick: () => void };
  children: string;
};

function ToastActions({
  open,
  action,
  onDismiss,
  dismissLabel = 'Dismiss message',
}: Pick<ToastProps, 'open' | 'action' | 'onDismiss' | 'dismissLabel'>) {
  const previous = useRef<HTMLElement | null>(null);

  function dismiss() {
    previous.current?.focus({ preventScroll: true });
    onDismiss();
  }

  return (
    <div
      className="s2g-toast-actions"
      aria-hidden={!open}
      onFocus={({ currentTarget, relatedTarget }) => {
        if (currentTarget.contains(relatedTarget)) return;
        previous.current = relatedTarget instanceof HTMLElement ? relatedTarget : null;
      }}
      onBlur={({ currentTarget, relatedTarget }) => {
        if (!currentTarget.contains(relatedTarget)) previous.current = null;
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return;
        event.preventDefault();
        event.stopPropagation();
        dismiss();
      }}
    >
      {action && (
        <Button
          disabled={!open}
          onClick={() => {
            action.onClick();
            dismiss();
          }}
        >
          {action.label}
        </Button>
      )}
      <Button aria-label={dismissLabel} disabled={!open} onClick={dismiss}>
        <svg aria-hidden="true" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5">
          <path d="M3 3l10 10M13 3 3 13" />
        </svg>
      </Button>
    </div>
  );
}

export const Toast = forwardRef<HTMLDivElement, ToastProps>(function Toast(
  { open, onDismiss, dismissLabel, action, children, className, ...props },
  ref,
) {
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
      <ToastActions open={open} action={action} onDismiss={onDismiss} dismissLabel={dismissLabel} />
    </div>
  );
});
