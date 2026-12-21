import { useLayoutEffect, useRef, useState } from 'react';
import { Avatar, Badge, Button, EmptyState, SegmentedControl, Stack } from '@slop2gether/react';

type Notification = { id: string; sender: string; message: string; read: boolean };
type InboxProps = {
  notifications: readonly Notification[];
  onMarkRead: (ids: string[]) => void;
  onMarkUnread: (ids: string[]) => void;
};

function NotificationRow({ item, onToggle }: { item: Notification; onToggle: () => void }) {
  const action = item.read ? 'Mark as unread' : 'Mark as read';
  return (
    <Stack role="listitem" direction="row" justify="space-between" gap="small">
      <Stack direction="row" style={{ flex: '1 1 16rem' }}>
        <Avatar name={item.sender} aria-hidden="true" />
        <div style={{ flex: 1 }}>
          <Stack direction="row" gap="small">
            <strong>{item.sender}</strong>
            {item.read ? <Badge>Read</Badge> : <Badge variant="info">Unread</Badge>}
          </Stack>
          <div style={{ color: 'var(--s2g-text-secondary)' }}>{item.message}</div>
        </div>
      </Stack>
      <Button
        style={{ inlineSize: '9rem' }}
        aria-label={`${action}: ${item.sender} — ${item.message}`}
        onClick={onToggle}
      >
        {action}
      </Button>
    </Stack>
  );
}

function InboxActions({
  canMarkAll,
  canUndo,
  onMarkAll,
  onUndo,
}: {
  canMarkAll: boolean;
  canUndo: boolean;
  onMarkAll: () => void;
  onUndo: () => void;
}) {
  const markAll = useRef<HTMLButtonElement>(null);
  const undo = useRef<HTMLButtonElement>(null);
  const pendingFocus = useRef<HTMLButtonElement | null>(null);

  useLayoutEffect(() => {
    pendingFocus.current?.focus();
    pendingFocus.current = null;
  });

  return (
    <Stack direction="row" gap="small">
      <Button
        ref={markAll}
        variant="primary"
        disabled={!canMarkAll}
        onClick={() => {
          pendingFocus.current = undo.current;
          onMarkAll();
        }}
      >
        Mark all as read
      </Button>
      <Button
        ref={undo}
        aria-label="Undo mark all as read"
        disabled={!canUndo}
        onClick={() => {
          pendingFocus.current = markAll.current;
          onUndo();
        }}
      >
        Undo
      </Button>
    </Stack>
  );
}

export function NotificationInbox({ notifications, onMarkRead, onMarkUnread }: InboxProps) {
  const [view, setView] = useState('all');
  const [lastBatch, setLastBatch] = useState<string[]>([]);
  const filter = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const unread = notifications.filter((item) => !item.read);
  const visible = view === 'all' ? notifications : unread;
  const readIds = new Set(notifications.filter((item) => item.read).map((item) => item.id));
  const restorable = lastBatch.filter((id) => readIds.has(id));

  function toggle(item: Notification) {
    if (view === 'unread') {
      const buttons = list.current?.querySelectorAll('button');
      const index = visible.indexOf(item);
      const next = buttons?.[index + 1] ?? buttons?.[index - 1];
      (next ?? filter.current?.querySelector<HTMLInputElement>('input:checked'))?.focus();
    }
    setLastBatch((ids) => ids.filter((id) => id !== item.id));
    if (item.read) onMarkUnread([item.id]);
    else onMarkRead([item.id]);
  }

  function markAll() {
    const ids = unread.map(({ id }) => id);
    setLastBatch(ids);
    onMarkRead(ids);
  }

  function undo() {
    setLastBatch([]);
    onMarkUnread(restorable);
  }

  return (
    <Stack gap="large">
      <Stack direction="row" justify="space-between">
        <Stack direction="row" gap="small">
          <SegmentedControl
            ref={filter}
            label="Show notifications"
            value={view}
            onValueChange={setView}
            items={[
              { value: 'all', label: 'All' },
              { value: 'unread', label: 'Unread' },
            ]}
          />
          <div role="status" style={{ margin: 0 }}>
            <Badge variant={unread.length ? 'info' : 'success'}>{`${unread.length} unread`}</Badge>
          </div>
        </Stack>
        <InboxActions
          canMarkAll={unread.length > 0}
          canUndo={restorable.length > 0}
          onMarkAll={markAll}
          onUndo={undo}
        />
      </Stack>
      {visible.length ? (
        <Stack ref={list} role="list" aria-label="Notifications" gap="large">
          {visible.map((item) => (
            <NotificationRow key={item.id} item={item} onToggle={() => toggle(item)} />
          ))}
        </Stack>
      ) : (
        <EmptyState
          headingAs="h3"
          heading={notifications.length ? 'No unread notifications' : 'No notifications yet'}
          description={
            notifications.length
              ? 'You’re all caught up. Choose All to revisit earlier notifications.'
              : 'New notifications will appear here.'
          }
        />
      )}
    </Stack>
  );
}

const sample = [
  {
    id: 'reply',
    sender: 'Maya Chen',
    message: 'Replied to your comment on Studio notes.',
    read: false,
  },
  {
    id: 'invite',
    sender: 'Theo Davis',
    message: 'Invited you to the editorial team.',
    read: false,
  },
  {
    id: 'cover',
    sender: 'Avery Patel',
    message: 'Uploaded a new cover for Studio notes.',
    read: true,
  },
  {
    id: 'review',
    sender: 'Sam Rivera',
    message: 'Asked you to review the April issue.',
    read: false,
  },
];

export function NotificationInboxDemo() {
  const [notifications, setNotifications] = useState(sample);

  function setRead(ids: string[], read: boolean) {
    const selected = new Set(ids);
    setNotifications((items) =>
      items.map((item) => (selected.has(item.id) ? { ...item, read } : item)),
    );
  }

  return (
    <NotificationInbox
      notifications={notifications}
      onMarkRead={(ids) => setRead(ids, true)}
      onMarkUnread={(ids) => setRead(ids, false)}
    />
  );
}
