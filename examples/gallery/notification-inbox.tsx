import { useRef, useState } from 'react';
import { Avatar, Badge, Button, EmptyState, SegmentedControl, Stack } from '@slop2gether/react';

type Notification = { id: string; sender: string; message: string; read: boolean };
type InboxProps = {
  notifications: readonly Notification[];
  onMarkRead: (ids: string[]) => void;
};

function NotificationRow({ item, onRead }: { item: Notification; onRead: () => void }) {
  return (
    <Stack role="listitem" direction="row" justify="space-between" gap="small">
      <Stack direction="row" style={{ flex: '1 1 16rem' }}>
        <Avatar name={item.sender} aria-hidden="true" />
        <div style={{ flex: 1 }}>
          <strong>{item.sender}</strong>
          <div style={{ color: 'var(--s2g-text-secondary)' }}>{item.message}</div>
        </div>
      </Stack>
      {item.read ? (
        <Badge>Read</Badge>
      ) : (
        <Button aria-label={`Mark as read: ${item.sender} — ${item.message}`} onClick={onRead}>
          Mark as read
        </Button>
      )}
    </Stack>
  );
}

export function NotificationInbox({ notifications, onMarkRead }: InboxProps) {
  const [view, setView] = useState('all');
  const filter = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const unread = notifications.filter((item) => !item.read);
  const visible = view === 'all' ? notifications : unread;

  function markRead(item?: Notification) {
    const buttons = list.current?.querySelectorAll('button');
    const index = item ? unread.indexOf(item) : -1;
    const next = item && (buttons?.[index + 1] ?? buttons?.[index - 1]);
    (next ?? filter.current?.querySelector<HTMLInputElement>('input:checked'))?.focus();
    onMarkRead(item ? [item.id] : unread.map(({ id }) => id));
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
        <Button variant="primary" disabled={!unread.length} onClick={() => markRead()}>
          Mark all as read
        </Button>
      </Stack>
      {visible.length ? (
        <Stack ref={list} role="list" aria-label="Notifications" gap="large">
          {visible.map((item) => (
            <NotificationRow key={item.id} item={item} onRead={() => markRead(item)} />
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

  return (
    <NotificationInbox
      notifications={notifications}
      onMarkRead={(ids) => {
        setNotifications((items) =>
          items.map((item) => (ids.includes(item.id) ? { ...item, read: true } : item)),
        );
      }}
    />
  );
}
