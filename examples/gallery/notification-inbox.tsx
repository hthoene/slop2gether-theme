import { useLayoutEffect, useRef, useState } from 'react';
import {
  Avatar,
  Badge,
  Button,
  EmptyState,
  FormField,
  Highlight,
  type HighlightProps,
  SearchField,
  SegmentedControl,
  SettingRow,
  Stack,
  Switch,
} from '@slop2gether/react';
import { createHighlightMatcher } from '@slop2gether/theme/components/highlight.mjs';

type Notification = { id: string; sender: string; message: string; read: boolean };
type InboxProps = {
  notifications: readonly Notification[];
  onMarkRead: (ids: string[]) => void;
  onMarkUnread: (ids: string[]) => void;
};

function NotificationRow({
  item,
  marking,
  onToggle,
}: {
  item: Notification;
  marking: Pick<HighlightProps, 'query' | 'ignoreAccents'>;
  onToggle: () => void;
}) {
  const action = item.read ? 'Mark as unread' : 'Mark as read';
  return (
    <Stack role="listitem" direction="row" justify="space-between" gap="small">
      <Stack direction="row" style={{ flex: '1 1 16rem' }}>
        <Avatar name={item.sender} aria-hidden="true" />
        <div style={{ flex: 1 }}>
          <Stack direction="row" gap="small">
            <strong>
              <Highlight {...marking}>{item.sender}</Highlight>
            </strong>
            {item.read ? <Badge>Read</Badge> : <Badge variant="info">Unread</Badge>}
          </Stack>
          <div style={{ color: 'var(--s2g-text-secondary)' }}>
            <Highlight {...marking}>{item.message}</Highlight>
          </div>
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
  searching,
  focusSearch,
  canMarkAll,
  canUndo,
  onMarkAll,
  onUndo,
}: {
  searching: boolean;
  focusSearch: () => void;
  canMarkAll: boolean;
  canUndo: boolean;
  onMarkAll: () => void;
  onUndo: () => void;
}) {
  const markAll = useRef<HTMLButtonElement>(null);
  const undo = useRef<HTMLButtonElement>(null);
  const pendingFocus = useRef<HTMLButtonElement | null>(null);

  useLayoutEffect(() => {
    if (pendingFocus.current?.disabled) focusSearch();
    else pendingFocus.current?.focus();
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
        {searching ? 'Mark matches as read' : 'Mark all as read'}
      </Button>
      <Button
        ref={undo}
        aria-label="Undo last batch of notifications marked as read"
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

function EmptyInbox({ searching, hiddenBy }: { searching: boolean; hiddenBy?: string }) {
  if (hiddenBy === 'read') {
    return (
      <EmptyState
        headingAs="h3"
        heading={searching ? 'No matches marked as read' : 'No notifications marked as read'}
        description={
          searching
            ? 'Choose Unread to see matching notifications.'
            : 'Notifications you mark as read will appear here.'
        }
      />
    );
  }
  if (hiddenBy === 'unread') {
    return (
      <EmptyState
        headingAs="h3"
        heading={searching ? 'No unread matches' : 'No unread notifications'}
        description={
          searching
            ? 'Choose All to see matching notifications you’ve already read.'
            : 'You’re all caught up. Choose All to revisit earlier notifications.'
        }
      />
    );
  }
  return (
    <EmptyState
      headingAs="h3"
      heading={searching ? 'No matching notifications' : 'No notifications yet'}
      description={
        searching
          ? 'Try another sender or message, or clear the search.'
          : 'New notifications will appear here.'
      }
    />
  );
}

export function NotificationInbox({ notifications, onMarkRead, onMarkUnread }: InboxProps) {
  const [query, setQuery] = useState('');
  const [ignoreAccents, setIgnoreAccents] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  const [view, setView] = useState('all');
  const [lastBatch, setLastBatch] = useState<string[]>([]);
  const filter = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const terms = query.match(/\S+/g) ?? [];
  const searching = terms.length > 0;
  const matchers = terms.map((term) => createHighlightMatcher(term, { ignoreAccents }));
  const matches = notifications.filter(({ sender, message }) =>
    matchers.every((matcher) => matcher.test(sender) || matcher.test(message)),
  );
  const showingRead = view === 'read';
  const visible = view === 'all' ? matches : matches.filter((item) => item.read === showingRead);
  const unread = visible.filter((item) => !item.read);
  const readIds = new Set(notifications.filter((item) => item.read).map((item) => item.id));
  const restorable = lastBatch.filter((id) => readIds.has(id));

  function toggle(item: Notification) {
    if (view !== 'all') {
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
      <FormField label="Search notifications">
        <SearchField
          ref={search}
          placeholder="Sender or message"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </FormField>
      <SettingRow label="Ignore accents">
        <Switch
          checked={ignoreAccents}
          onChange={(event) => setIgnoreAccents(event.currentTarget.checked)}
        />
      </SettingRow>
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
              { value: 'read', label: 'Read' },
            ]}
          />
          <div role="status" style={{ margin: 0 }}>
            {showingRead ? (
              <Badge>{`${visible.length} read`}</Badge>
            ) : (
              <Badge variant={unread.length ? 'info' : 'success'}>
                {searching
                  ? `${visible.length} shown · ${unread.length} unread`
                  : `${unread.length} unread`}
              </Badge>
            )}
          </div>
        </Stack>
        <InboxActions
          searching={searching}
          focusSearch={() => search.current?.focus()}
          canMarkAll={unread.length > 0}
          canUndo={restorable.length > 0}
          onMarkAll={markAll}
          onUndo={undo}
        />
      </Stack>
      {visible.length ? (
        <Stack ref={list} role="list" aria-label="Notifications" gap="large">
          {visible.map((item) => (
            <NotificationRow
              key={item.id}
              item={item}
              marking={{ query: terms, ignoreAccents }}
              onToggle={() => toggle(item)}
            />
          ))}
        </Stack>
      ) : (
        <EmptyInbox searching={searching} hiddenBy={matches.length ? view : undefined} />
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
    sender: 'Théo Davis',
    message: 'Invited you to join the Café Journal editorial team.',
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
    sender: 'Théo Davis',
    message: 'Asked you to review the April issue of Café Journal.',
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
