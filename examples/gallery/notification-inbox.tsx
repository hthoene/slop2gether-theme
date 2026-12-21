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
    <Stack role="listitem" aria-label={item.read ? 'Read' : 'Unread'} direction="row" align="start">
      <Avatar name={item.sender} aria-hidden="true" />
      <Stack direction="row" style={{ flex: 1, rowGap: 0 }}>
        <div style={{ flex: '1 1 16rem' }}>
          <Stack direction="row" gap="small" style={{ flexWrap: 'nowrap' }}>
            <Highlight
              {...marking}
              style={{ fontWeight: item.read ? 'normal' : 'var(--s2g-weight-bold)' }}
            >
              {item.sender}
            </Highlight>
            {!item.read && (
              <svg aria-hidden="true" width="8" height="8" viewBox="0 0 8 8" fill="currentColor">
                <circle cx="4" cy="4" r="4" />
              </svg>
            )}
          </Stack>
          <div style={{ color: 'var(--s2g-text-secondary)' }}>
            <Highlight {...marking}>{item.message}</Highlight>
          </div>
        </div>
        <Button
          style={{
            '--s2g-page': 'transparent',
            '--s2g-border-control': 'transparent',
            inlineSize: '8rem',
            paddingInline: 0,
            justifyContent: 'start',
            textDecoration: 'underline',
            textUnderlineOffset: '0.2em',
          }}
          aria-label={`${action}: ${item.sender} — ${item.message}`}
          onClick={onToggle}
        >
          {action}
        </Button>
      </Stack>
    </Stack>
  );
}

function InboxActions({
  searching,
  focusSearch,
  canMarkRead,
  canMarkUnread,
  undoStatus,
  onMarkAll,
  onUndo,
}: {
  searching: boolean;
  focusSearch: () => void;
  canMarkRead: boolean;
  canMarkUnread: boolean;
  undoStatus?: 'read' | 'unread';
  onMarkAll: (read: boolean) => void;
  onUndo: () => void;
}) {
  const markRead = useRef<HTMLButtonElement>(null);
  const markUnread = useRef<HTMLButtonElement>(null);
  const undo = useRef<HTMLButtonElement>(null);
  const pendingFocus = useRef<HTMLButtonElement | null>(null);

  useLayoutEffect(() => {
    if (pendingFocus.current?.disabled) focusSearch();
    else pendingFocus.current?.focus();
    pendingFocus.current = null;
  });

  function markAll(read: boolean) {
    pendingFocus.current = undo.current;
    onMarkAll(read);
  }

  return (
    <Stack direction="row" gap="small">
      <Button
        ref={markRead}
        variant="primary"
        disabled={!canMarkRead}
        onClick={() => markAll(true)}
      >
        {searching ? 'Mark matches as read' : 'Mark all as read'}
      </Button>
      <Button ref={markUnread} disabled={!canMarkUnread} onClick={() => markAll(false)}>
        {searching ? 'Mark matches as unread' : 'Mark all as unread'}
      </Button>
      <Button
        ref={undo}
        aria-label={
          undoStatus ? `Undo last batch of notifications marked as ${undoStatus}` : undefined
        }
        disabled={!undoStatus}
        onClick={() => {
          pendingFocus.current = undoStatus === 'read' ? markRead.current : markUnread.current;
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
  const [lastBatch, setLastBatch] = useState<{ read: boolean; ids: Set<string> } | null>(null);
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
  const restorable = notifications.filter(
    (item) => lastBatch?.read === item.read && lastBatch.ids.has(item.id),
  );

  function toggle(item: Notification) {
    if (view !== 'all') {
      const buttons = list.current?.querySelectorAll('button');
      const index = visible.indexOf(item);
      const next = buttons?.[index + 1] ?? buttons?.[index - 1];
      (next ?? filter.current?.querySelector<HTMLInputElement>('input:checked'))?.focus();
    }
    if (lastBatch?.ids.has(item.id)) {
      const ids = new Set(lastBatch.ids);
      ids.delete(item.id);
      setLastBatch({ ...lastBatch, ids });
    }
    if (item.read) onMarkUnread([item.id]);
    else onMarkRead([item.id]);
  }

  function markAll(read: boolean) {
    const ids = visible.filter((item) => item.read !== read).map((item) => item.id);
    setLastBatch({ read, ids: new Set(ids) });
    if (read) onMarkRead(ids);
    else onMarkUnread(ids);
  }

  function undo() {
    const ids = restorable.map((item) => item.id);
    setLastBatch(null);
    if (lastBatch?.read) onMarkUnread(ids);
    else onMarkRead(ids);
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
          <div role="status">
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
          canMarkRead={unread.length > 0}
          canMarkUnread={visible.length > unread.length}
          undoStatus={restorable.length ? (lastBatch?.read ? 'read' : 'unread') : undefined}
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
