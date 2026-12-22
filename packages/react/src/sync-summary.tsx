'use client';

import { forwardRef, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';
import { SyncIcon } from './sync-icon.js';
import { useTexts } from './language.js';

export const syncSummaryTexts = {
  label: 'Sync status',
  offline: 'Offline',
  sending: 'Sending changes',
  waiting: 'Waiting to send',
  synced: 'Everything is sent',
  empty: 'Nothing is waiting to be sent',
  position: (done: number, total: number) => `${done} of ${total}`,
  local: (count: number) => `${count} on this device`,
  failed: (count: number) => `${count} not sent`,
  conflicts: (count: number) => `${count} to decide`,
};

export type SyncSummaryProps = Omit<ControlProps<'div'>, 'children'> & {
  online: boolean;
  local?: number;
  failed?: number;
  conflicts?: number;
  sending?: { done: number; total: number };
  detail?: ReactNode;
  action?: ReactNode;
  labels?: Partial<typeof syncSummaryTexts>;
};

const icons = {
  offline: 'offline',
  sending: 'sending',
  attention: 'conflict',
  waiting: 'local',
  synced: 'synced',
} as const;

export const SyncSummary = forwardRef<HTMLDivElement, SyncSummaryProps>(function SyncSummary(
  {
    online,
    local = 0,
    failed = 0,
    conflicts = 0,
    sending,
    detail,
    action,
    labels,
    className,
    ...props
  },
  ref,
) {
  const copy = useTexts('SyncSummary', syncSummaryTexts, labels);
  const problems = [conflicts && copy.conflicts(conflicts), failed && copy.failed(failed)]
    .filter(Boolean)
    .join(' · ');
  const waiting = local ? copy.local(local) : '';

  function describe(): [keyof typeof icons, string, ReactNode] {
    if (!online) {
      const counts = [waiting, problems].filter(Boolean).join(' · ');
      return ['offline', copy.offline, counts || copy.empty];
    }
    if (sending) return ['sending', copy.sending, copy.position(sending.done, sending.total)];
    if (problems) return ['attention', problems, waiting || detail];
    if (waiting) return ['waiting', copy.waiting, waiting];
    return ['synced', copy.synced, detail];
  }
  const [state, heading, secondary] = describe();

  return (
    <div
      role="group"
      aria-label={copy.label}
      {...props}
      ref={ref}
      className={classes('s2g-sync-summary', className)}
      data-state={state}
    >
      <SyncIcon name={icons[state]} />
      <div>
        <div role="status">{heading}</div>
        <div>{secondary}</div>
      </div>
      {action}
    </div>
  );
});
