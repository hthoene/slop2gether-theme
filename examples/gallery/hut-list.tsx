import { useId, type KeyboardEvent, type MouseEvent } from 'react';
import {
  ActionMenu,
  ContextMenu,
  EmptyState,
  Button,
  Highlight,
  type ActionMenuProps,
} from '@slop2gether/react';
import { Icon, paths } from './hut-icons';
import { clock, folderName, folders } from './hut-mail';
import { words, type Row, type Sort } from './hut-search';
import type { MailWindow } from './hut-window';

const day = 86_400_000;
const startOfDay = (at: number) => new Date(at).setHours(0, 0, 0, 0);
const age = (at: number) => Math.round((startOfDay(clock()) - startOfDay(at)) / day);

function period(at: number) {
  const days = age(at);
  if (days < 1) return 'Today';
  if (days === 1) return 'Yesterday';
  return days < 7 ? 'Past week' : 'Older';
}

export function shortTime(at: number) {
  const days = age(at);
  const format = (options: Intl.DateTimeFormatOptions) =>
    new Date(at).toLocaleString('en-GB', options);
  if (days < 2) return format({ hour: '2-digit', minute: '2-digit' });
  if (days < 7) return format({ weekday: 'short', hour: '2-digit', minute: '2-digit' });
  return format({ day: 'numeric', month: 'short' });
}

export const moveItems = (current?: string) =>
  folders
    .filter(({ id }) => id !== 'drafts' && id !== 'sent' && id !== current)
    .map(({ id, name }) => ({ value: 'to:' + id, label: name }));

function contextItems({ rows, targets, view, searching }: MailWindow): ActionMenuProps['items'] {
  const chosen = rows.filter(({ id }) => targets.includes(id));
  const threads = chosen.filter(({ kind }) => kind === 'thread');
  const disabled = !threads.length;
  const one = threads.length !== 1 || chosen.length !== 1;
  const unread = !threads.some((row) => row.unread);
  const stored = !threads.some(({ folder }) => folder !== 'archive' && folder !== 'trash');
  const folder = searching ? undefined : view.folder;
  return [
    { value: 'reply', label: 'Reply', shortcut: ['R'], disabled: one },
    { value: 'replyAll', label: 'Reply all', shortcut: ['A'], disabled: one },
    { value: 'forward', label: 'Forward', shortcut: ['F'], disabled: one },
    {
      value: disabled || !stored ? 'to:archive' : 'to:inbox',
      label: disabled || !stored ? 'Archive' : 'Move to Inbox',
      shortcut: ['E'],
      disabled,
      separatorBefore: true,
    },
    {
      value: unread ? 'unread' : 'read',
      label: unread ? 'Mark as unread' : 'Mark as read',
      shortcut: ['U'],
      disabled,
    },
    { value: 'move', label: 'Move to', disabled, children: moveItems(folder) },
    {
      value: 'delete',
      label: disabled && chosen.length ? 'Discard draft' : 'Delete',
      shortcut: ['Delete'],
      disabled: !chosen.length || (!searching && view.folder === 'trash'),
      disabledReason: chosen.length ? 'Already in Trash.' : undefined,
      separatorBefore: true,
    },
  ];
}

export function runCommand(app: MailWindow, action: string) {
  if (action === 'reply') app.write('reply');
  if (action === 'replyAll') app.write('reply', true);
  if (action === 'forward') app.write('forward');
  if (action === 'read' || action === 'unread') app.markUnread(action === 'unread');
  if (action === 'delete') app.remove();
  if (action.startsWith('to:')) app.move(action.slice(3));
}

const orders: { value: Sort; label: string }[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'sender', label: 'Sender A–Z' },
  { value: 'unread', label: 'Unread first' },
];

function RowText({ row, app }: { row: Row; app: MailWindow }) {
  const marking = { query: words(app.view.query), ignoreAccents: true };
  return (
    <span className="hut-row-text">
      <span className="hut-row-line">
        {row.unread && <span role="img" aria-label="Unread" className="hut-dot" />}
        <span className="hut-names">
          <Highlight {...marking}>{row.names}</Highlight>
        </span>
        {row.count > 1 && (
          <span className="hut-count" aria-label={`${row.count} messages`}>
            {row.count}
          </span>
        )}
        {row.draft && (row.kind === 'thread' || app.searching) && (
          <span className="hut-draft-mark">Draft</span>
        )}
        <time dateTime={new Date(row.at).toISOString()}>{shortTime(row.at)}</time>
      </span>
      <span className="hut-row-line">
        <span className="hut-row-subject">
          <Highlight {...marking}>{row.subject}</Highlight>
        </span>
        {app.searching && <span className="hut-place">{folderName(row.folder)}</span>}
      </span>
      <span className="hut-row-line hut-preview">
        <span>
          <Highlight {...marking}>{row.text}</Highlight>
        </span>
      </span>
      {row.files.length > 0 && (
        <span className="hut-row-line hut-row-files">
          <Icon path={paths.clip} />
          <span className="hut-row-file">
            <Highlight {...marking}>{row.files[0]}</Highlight>
          </span>
          {row.files.length > 1 && <span>+{row.files.length - 1}</span>}
        </span>
      )}
    </span>
  );
}

function MailRow({ row, app }: { row: Row; app: MailWindow }) {
  const { selected, active } = app;

  function click(event: MouseEvent) {
    const box = (event.target as Element).closest('.hut-check');
    if (event.shiftKey) return app.extend(row.id);
    const tapped = app.picking && app.single();
    if (box || tapped || event.ctrlKey || event.metaKey) return app.toggle(row.id);
    app.show(row.id);
  }

  return (
    <div
      role="option"
      className="hut-row"
      data-row={row.id}
      data-unread={row.unread || undefined}
      tabIndex={active === row.id ? 0 : -1}
      aria-selected={selected.includes(row.id)}
      draggable={row.kind === 'thread'}
      onDragStart={(event) => {
        const ids = selected.includes(row.id) ? selected : [row.id];
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', row.subject);
        event.dataTransfer.setData('application/x-hut-mail', JSON.stringify(ids));
      }}
      // Keep Shift+click from selecting text across rows.
      onMouseDown={(event) => event.shiftKey && event.preventDefault()}
      onClick={click}
    >
      <span className="hut-check" aria-hidden="true">
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3.5 8.5l3 3 6-7" />
        </svg>
      </span>
      <RowText row={row} app={app} />
    </div>
  );
}

function listKeys(event: KeyboardEvent, app: MailWindow) {
  const command = event.ctrlKey || event.metaKey;
  const how = event.shiftKey ? 'extend' : command ? 'move' : 'open';
  const { key } = event;
  if (event.altKey) return;
  if (key === 'ArrowDown') app.step(1, how);
  else if (key === 'ArrowUp') app.step(-1, how);
  else if (key === 'Home') app.step(-app.rows.length, how);
  else if (key === 'End') app.step(app.rows.length, how);
  else if (key === ' ' && app.active) app.toggle(app.active);
  else if (key === 'Enter' && app.active) {
    app.show(app.active);
    app.focus('.hut-subject');
  } else return;
  event.preventDefault();
}

function EmptyList({ app }: { app: MailWindow }) {
  const { view, searching } = app;
  if (searching)
    return (
      <EmptyState
        compact
        headingAs="h4"
        heading="No matching mail"
        description={
          view.query.trim()
            ? `Nothing contains “${view.query.trim()}”${view.filters.length ? ' with these filters' : ''}.`
            : 'No conversation fits all filters.'
        }
        action={
          <Button
            onClick={() => {
              app.look({ query: '', filters: [] });
              app.focus('.hut-search input');
            }}
          >
            Clear search
          </Button>
        }
      />
    );
  const hints: Record<string, string> = {
    inbox: 'Everything is archived, moved or deleted.',
    drafts: 'Messages you start and do not send are kept here.',
    trash: 'Deleted conversations are kept here.',
  };
  return (
    <EmptyState
      compact
      headingAs="h4"
      heading={folderName(view.folder) + ' is empty'}
      description={hints[view.folder] ?? 'Drag conversations here or choose Move to.'}
    />
  );
}

export function MailList({ app }: { app: MailWindow }) {
  const { rows, view, searching, targets, picking } = app;
  const hint = useId();
  const dated = view.sort === 'newest' || view.sort === 'oldest';
  const groups = new Map<string, Row[]>();
  for (const row of rows) {
    const label = dated ? period(row.at) : '';
    groups.set(label, [...(groups.get(label) ?? []), row]);
  }
  const name = searching ? 'Search results' : folderName(view.folder);

  return (
    <ContextMenu
      className="hut-list"
      label="Actions for the selection"
      items={contextItems(app)}
      onAction={(action) => runCommand(app, action)}
      onContextMenu={(event) => {
        const row = (event.target as Element).closest<HTMLElement>('[data-row]')?.dataset.row;
        if (row && !targets.includes(row)) app.show(row, 'stay');
      }}
    >
      <div className="hut-list-head">
        <h3>{name}</h3>
        <span>{rows.length === 1 ? '1 item' : rows.length + ' items'}</span>
        <ActionMenu
          label={orders.find(({ value }) => value === view.sort)!.label}
          items={[{ value: 'sort', label: 'Sort by', selectedValue: view.sort, options: orders }]}
          onAction={(sort) => app.look({ sort: sort as Sort })}
        />
      </div>
      <div
        role="listbox"
        aria-multiselectable="true"
        aria-label={name}
        aria-describedby={hint}
        className="hut-rows"
        data-picking={picking || undefined}
        tabIndex={rows.length ? -1 : 0}
        onKeyDown={(event) => !event.defaultPrevented && listKeys(event, app)}
      >
        {rows.length > 0 &&
          [...groups].map(([label, items]) => (
            <div key={label} role="group" aria-label={label || name}>
              {label && (
                <div className="hut-period" aria-hidden="true">
                  {label}
                </div>
              )}
              {items.map((row) => (
                <MailRow key={row.id} row={row} app={app} />
              ))}
            </div>
          ))}
      </div>
      {!rows.length && <EmptyList app={app} />}
      <span id={hint} hidden>
        Press Shift and an arrow key to select several. Press the question mark for all shortcuts.
      </span>
    </ContextMenu>
  );
}
