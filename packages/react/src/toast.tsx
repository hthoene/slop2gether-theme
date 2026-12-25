'use client';

import {
  Fragment,
  forwardRef,
  useCallback,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { placeToast } from '@slop2gether/theme/components/toast.mjs';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { IconButton } from './icon-button.js';
import { useTexts } from './language.js';

export const toastTexts = {
  dismissLabel: 'Dismiss message',
};

export type ToastProps = Omit<ControlProps<'div'>, 'children'> & {
  open: boolean;
  /** Float at the lower edge of the window, clear of bars and the focused field. */
  fixed?: boolean;
  messageKey?: number;
  onDismiss: () => void;
  dismissLabel?: string;
  dismissAll?: { label: string; onClick: () => void };
  action?: { label: string; onClick: () => void };
  children: string;
};

export type ToastMessage = {
  message: string;
  groupKey?: string;
  action?: ToastProps['action'];
};

type QueuedMessage = ToastMessage & { occurrences: number };

type QueueState = {
  messages: QueuedMessage[];
  messageKey: number;
  last?: { item: QueuedMessage; multiple: boolean };
};

type ToastQueueOptions = {
  dismissAllLabel?: string;
  formatGroup?: (message: string, count: number) => string;
};

function queueMessage(messages: QueuedMessage[], item: ToastMessage) {
  if (item.groupKey !== undefined) {
    const group = messages.find((entry) => entry.groupKey === item.groupKey);
    if (group) {
      return messages.map((entry) =>
        entry === group ? { ...group, occurrences: group.occurrences + 1 } : entry,
      );
    }
  }
  return [...messages, { ...item, occurrences: 1 }];
}

export function useToastQueue({
  dismissAllLabel,
  formatGroup = (message, count) => `${message} (×${count})`,
}: ToastQueueOptions = {}) {
  const [{ messages, messageKey, last }, setQueue] = useState<QueueState>({
    messages: [],
    messageKey: 0,
  });

  const enqueue = useCallback((item: ToastMessage) => {
    setQueue((state) => ({
      messages: queueMessage(state.messages, item),
      messageKey: state.messageKey,
    }));
  }, []);

  function dismiss(all: boolean) {
    setQueue((state) => {
      const current = state.messages[0];
      if (!current || state.messageKey !== messageKey) return state;
      const remaining = all ? [] : state.messages.slice(1);
      return {
        messages: remaining,
        messageKey: state.messageKey + 1,
        // Keep only the visible message and its controls in place during the fade.
        last: remaining.length ? undefined : { item: current, multiple: state.messages.length > 1 },
      };
    });
  }

  const dismissAll = () => dismiss(true);
  const current = messages[0] ?? last?.item;
  const multiple = last?.multiple ?? messages.length > 1;
  const toastProps: ToastProps = {
    open: messages.length > 0,
    messageKey,
    onDismiss: () => dismiss(false),
    dismissAll:
      multiple && dismissAllLabel ? { label: dismissAllLabel, onClick: dismissAll } : undefined,
    children:
      current && current.occurrences > 1
        ? formatGroup(current.message, current.occurrences)
        : (current?.message ?? ''),
    action: current?.action,
  };
  return { enqueue, dismissAll, count: messages.length, toastProps };
}

type ToastActionsProps = Pick<ToastProps, 'open' | 'action' | 'onDismiss' | 'dismissAll'> & {
  dismissLabel: string;
  locked: boolean;
};

function ToastActions({ open, locked, action, dismissAll, ...props }: ToastActionsProps) {
  const controls = { disabled: !open, 'aria-disabled': locked || undefined };
  const previous = useRef<HTMLElement | null>(null);

  function dismiss(callback = props.onDismiss) {
    previous.current?.focus({ preventScroll: true });
    callback();
  }

  function runAction() {
    action?.onClick();
    dismiss();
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
        if (!locked) dismiss();
      }}
    >
      {action && (
        <Button {...controls} onClick={runAction}>
          {action.label}
        </Button>
      )}
      {dismissAll && (
        <Button {...controls} onClick={() => dismiss(dismissAll.onClick)}>
          {dismissAll.label}
        </Button>
      )}
      <IconButton label={props.dismissLabel} {...controls} onClick={() => dismiss()}>
        <svg viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5">
          <path d="M3 3l10 10M13 3 3 13" />
        </svg>
      </IconButton>
    </div>
  );
}

export const Toast = forwardRef<HTMLDivElement, ToastProps>(function Toast(
  {
    open,
    fixed,
    messageKey,
    onDismiss,
    dismissLabel,
    dismissAll,
    action,
    children,
    className,
    ...props
  },
  ref,
) {
  const toast = useRef<HTMLDivElement>(null);
  const texts = useTexts('Toast', toastTexts, { dismissLabel });

  useImperativeHandle(ref, () => toast.current as HTMLDivElement, []);
  useLayoutEffect(() => {
    if (fixed && toast.current) return placeToast(toast.current);
  }, [fixed]);

  return (
    <div
      {...props}
      ref={toast}
      className={classes('s2g-notice s2g-toast', className)}
      data-open={open}
      data-fixed={fixed || undefined}
    >
      <span role="status" aria-atomic="true">
        {open ? (
          <Fragment key={messageKey}>{children}</Fragment>
        ) : (
          <span aria-hidden="true">{children}</span>
        )}
      </span>
      <ToastActions
        open={open}
        locked={props['aria-disabled'] === true || props['aria-disabled'] === 'true'}
        action={action}
        onDismiss={onDismiss}
        dismissLabel={texts.dismissLabel}
        dismissAll={dismissAll}
      />
    </div>
  );
});
