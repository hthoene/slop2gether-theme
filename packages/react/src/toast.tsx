import { Fragment, forwardRef, useCallback, useRef, useState } from 'react';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';

export type ToastProps = Omit<ControlProps<'div'>, 'children'> & {
  open: boolean;
  messageKey?: number;
  onDismiss: () => void;
  dismissLabel?: string;
  action?: { label: string; onClick: () => void };
  children: string;
};

export type ToastMessage = {
  message: string;
  action?: ToastProps['action'];
};

type QueueState = {
  messages: ToastMessage[];
  open: boolean;
  messageKey: number;
};

export function useToastQueue() {
  const [{ messages, open, messageKey }, setQueue] = useState<QueueState>({
    messages: [],
    open: false,
    messageKey: 0,
  });

  const enqueue = useCallback((item: ToastMessage) => {
    setQueue((state) => ({
      ...state,
      messages: state.open ? [...state.messages, item] : [item],
      open: true,
    }));
  }, []);

  function onDismiss() {
    setQueue((state) => {
      if (!state.open || state.messageKey !== messageKey) return state;
      const remaining = state.messages.slice(1);
      return {
        // Keep the last message in the hidden toast to preserve its size as it fades.
        messages: remaining.length ? remaining : state.messages,
        open: remaining.length > 0,
        messageKey: state.messageKey + 1,
      };
    });
  }

  const toastProps: ToastProps = {
    open,
    messageKey,
    onDismiss,
    children: messages[0]?.message ?? '',
    action: messages[0]?.action,
  };
  return { enqueue, count: open ? messages.length : 0, toastProps };
}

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
  { open, messageKey, onDismiss, dismissLabel, action, children, className, ...props },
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
        {open ? (
          <Fragment key={messageKey}>{children}</Fragment>
        ) : (
          <span aria-hidden="true">{children}</span>
        )}
      </span>
      <ToastActions open={open} action={action} onDismiss={onDismiss} dismissLabel={dismissLabel} />
    </div>
  );
});
