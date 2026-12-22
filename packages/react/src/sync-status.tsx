import { forwardRef, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';
import { SyncIcon } from './sync-icon.js';

const defaults = {
  local: 'On this device',
  sending: 'Sending',
  synced: 'Sent',
  failed: 'Not sent',
  conflict: 'Needs a decision',
};

export type SyncState = keyof typeof defaults;

export type SyncStatusProps = Omit<ControlProps<'span'>, 'children'> & {
  state: SyncState;
  detail?: ReactNode;
  compact?: boolean;
  announce?: boolean;
  labels?: Partial<typeof defaults>;
};

export const SyncStatus = forwardRef<HTMLSpanElement, SyncStatusProps>(function SyncStatus(
  { state, detail, compact, announce, labels, className, ...props },
  ref,
) {
  const label = labels?.[state] ?? defaults[state];
  return (
    <span
      role={announce ? 'status' : undefined}
      title={compact ? label : undefined}
      {...props}
      ref={ref}
      className={classes('s2g-sync-status', className)}
      data-state={state}
      data-compact={compact || undefined}
    >
      <SyncIcon name={state} />
      <span>{label}</span>
      {detail != null && <span>{detail}</span>}
    </span>
  );
});
