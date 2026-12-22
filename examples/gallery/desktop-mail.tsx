import { useEffect, useRef, useState } from 'react';
import {
  ActionMenu,
  ActiveFilters,
  Button,
  IconButton,
  MobileAppBar,
  ResizablePanels,
  SearchField,
  SidebarItem,
  StatusBar,
  Toast,
} from '@slop2gether/react';
import { Icon, paths } from './hut-icons';
import { MailList } from './hut-list';
import { contacts, folderName, folders } from './hut-mail';
import { Reader } from './hut-reader';
import { filterLabel } from './hut-search';
import { ShortcutsDialog, useShortcuts } from './hut-shortcuts';
import { mailStyles } from './hut-styles';
import { useMailWindow, type MailWindow } from './hut-window';

function Folders({ app }: { app: MailWindow }) {
  const { threads, drafts } = app.box;
  const [over, setOver] = useState<string>();

  function link({ id, name, icon = paths.folder }: (typeof folders)[number]) {
    const unread = threads.filter((thread) => thread.folder === id && thread.unread).length;
    const count = id === 'drafts' ? drafts.length : id === 'trash' ? 0 : unread;
    const target = id !== 'drafts' && id !== 'sent';
    return (
      <SidebarItem
        key={id}
        href="#example-desktop-mail"
        icon={<Icon path={icon} />}
        count={count || undefined}
        aria-label={
          count ? `${name}, ${count} ${id === 'drafts' ? 'in progress' : 'unread'}` : name
        }
        aria-current={!app.searching && app.view.folder === id ? 'page' : undefined}
        data-over={over === id || undefined}
        onClick={(event) => {
          event.preventDefault();
          app.look({ folder: id, query: '', filters: [] });
        }}
        onDragOver={(event) => {
          if (!target || !event.dataTransfer.types.includes('application/x-hut-mail')) return;
          event.preventDefault();
          setOver(id);
        }}
        onDragLeave={() => setOver(undefined)}
        onDrop={(event) => {
          event.preventDefault();
          setOver(undefined);
          const ids = event.dataTransfer.getData('application/x-hut-mail');
          if (target && ids) app.move(id, JSON.parse(ids));
        }}
      >
        {name}
      </SidebarItem>
    );
  }

  return (
    <nav className="hut-folders" aria-label="Folders">
      {folders.filter(({ season }) => !season).map(link)}
      <strong>Season 2026</strong>
      {folders.filter(({ season }) => season).map(link)}
    </nav>
  );
}

function Search({ app }: { app: MailWindow }) {
  const input = useRef<HTMLInputElement>(null);
  const { query, filters } = app.view;
  const senders = contacts.filter(({ email }) =>
    app.box.threads.some(({ messages }) => messages.some(({ from }) => from.email === email)),
  );
  const option = (value: string, label: string) => ({
    value,
    label,
    checked: filters.includes(value),
  });
  const change = (id: string) =>
    app.look({
      filters: filters.includes(id) ? filters.filter((item) => item !== id) : [...filters, id],
    });

  return (
    <div className="hut-search" role="search">
      <SearchField
        ref={input}
        aria-label="Search all folders"
        aria-keyshortcuts="/"
        placeholder="Search all folders"
        value={query}
        onChange={({ currentTarget }) => app.look({ query: currentTarget.value })}
        onKeyDown={(event) => {
          if (event.key !== 'ArrowDown' && event.key !== 'Enter') return;
          event.preventDefault();
          app.focusRow();
        }}
      />
      <ActionMenu
        label="Filter"
        items={[
          option('unread', 'Unread'),
          option('files', 'Has attachment'),
          {
            value: 'from',
            label: 'From',
            separatorBefore: true,
            children: senders.map(({ name, email }) => option('from:' + email, name)),
          },
          {
            value: 'in',
            label: 'In folder',
            children: folders.map(({ id, name }) => option('in:' + id, name)),
          },
        ]}
        onAction={change}
      />
      {filters.length > 0 && (
        <ActiveFilters
          aria-label="Search filters"
          filters={filters.map((id) => ({ id, label: filterLabel(id) }))}
          emptyFocusRef={input}
          onRemove={change}
          onClearAll={() => app.look({ filters: [] })}
          clearAllLabel={filters.length > 1 ? 'Clear filters' : undefined}
        />
      )}
    </div>
  );
}

function Bar({ app }: { app: MailWindow }) {
  const { pane, picking, selected, rows, view, thread } = app;
  const compose = (
    <button type="button" aria-label="New message" onClick={() => app.write('new')}>
      <Icon path={paths.write} />
    </button>
  );
  const unread = rows.some((row) => row.unread && selected.includes(row.id));
  const stored = rows.some(
    ({ id, folder }) => selected.includes(id) && (folder === 'archive' || folder === 'trash'),
  );
  return (
    <MobileAppBar
      headingAs="h3"
      heading={
        pane === 'folders'
          ? 'Folders'
          : pane === 'reader'
            ? thread
              ? 'Conversation'
              : 'New message'
            : app.searching
              ? 'Search results'
              : folderName(view.folder)
      }
      back={
        pane === 'folders'
          ? undefined
          : { label: pane === 'list' ? 'All folders' : 'Back to the list', onClick: app.back }
      }
      selection={
        picking && pane === 'list'
          ? {
              label: selected.length + ' selected',
              onClear: app.clearSelection,
              actions: (
                <>
                  <button
                    type="button"
                    aria-label={stored ? 'Move to Inbox' : 'Archive'}
                    onClick={() => app.move(stored ? 'inbox' : 'archive')}
                  >
                    <Icon path={stored ? paths.inbox : paths.archive} />
                  </button>
                  <button
                    type="button"
                    aria-label={unread ? 'Mark as read' : 'Mark as unread'}
                    onClick={() => app.markUnread(!unread)}
                  >
                    <Icon path={unread ? paths.read : paths.unread} />
                  </button>
                  <button type="button" aria-label="Delete" onClick={() => app.remove()}>
                    <Icon path={paths.trash} />
                  </button>
                </>
              ),
            }
          : undefined
      }
      actions={pane === 'reader' ? undefined : compose}
    />
  );
}

/** Hide a message after a while. Undo stays available with Ctrl+Z or ⌘Z. */
function MailToast({ app }: { app: MailWindow }) {
  const { notice, dismiss, undo } = app.box;
  const [held, setHeld] = useState(false);
  const shown = useRef(notice);
  if (notice) shown.current = notice;
  const id = notice?.id;
  const latest = useRef(dismiss);
  latest.current = dismiss;
  useEffect(() => {
    if (!id || held) return;
    const timer = setTimeout(() => latest.current(), 11_000);
    return () => clearTimeout(timer);
  }, [id, held]);

  return (
    <Toast
      open={Boolean(notice)}
      onDismiss={dismiss}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
      action={
        shown.current?.undo ? { label: 'Undo', onClick: () => undo(shown.current?.id) } : undefined
      }
    >
      {shown.current?.text ?? ''}
    </Toast>
  );
}

export function DesktopMail() {
  const app = useMailWindow();
  const { rows, waiting, pane, root } = app;
  const dialog = useRef<HTMLDialogElement>(null);
  const { letters, setLetters, handleKey } = useShortcuts(app, dialog);
  const unread = rows.filter((row) => row.unread).length;
  const waitingName =
    waiting &&
    (app.box.threads.find(({ id }) => id === waiting.thread)?.subject ?? waiting.subject.trim());

  return (
    <div className="hut-mail" ref={root} data-pane={pane} tabIndex={-1} onKeyDown={handleKey}>
      <style>{mailStyles}</style>
      <div className="hut-window">
        <header className="hut-header">
          <strong>Kessel Hut</strong>
          <Button variant="primary" title="New message (C)" onClick={() => app.write('new')}>
            <Icon path={paths.write} />
            New message
          </Button>
          <Search app={app} />
          <IconButton
            label="Keyboard shortcuts"
            title="Keyboard shortcuts (?)"
            onClick={() => dialog.current!.showModal()}
          >
            <Icon path={paths.keys} />
          </IconButton>
        </header>
        <Bar app={app} />
        <ResizablePanels
          className="hut-panes"
          firstLabel="Folders"
          secondLabel="Mail"
          defaultSize={16}
          minSize={12}
          maxSize={28}
          stackBelow={0}
        >
          <Folders app={app} />
          <ResizablePanels
            firstLabel="Messages"
            secondLabel="Reading pane"
            defaultSize={38}
            minSize={26}
            maxSize={60}
            stackBelow={0}
          >
            <MailList app={app} />
            <div className="hut-reader">
              <Reader app={app} />
            </div>
          </ResizablePanels>
        </ResizablePanels>
        <MailToast app={app} />
        <StatusBar
          aria-label="Mailbox"
          documentStatus={
            app.searching
              ? 'Searching everywhere except Trash'
              : app.view.folder === 'drafts'
                ? 'Drafts stay here until you send or discard them.'
                : unread
                  ? `${unread} unread in this folder`
                  : 'No unread mail in this folder'
          }
          selection={
            waiting ? (
              <Button onClick={() => app.resume(waiting.id)}>
                Continue {waitingName ? `“${waitingName}”` : 'draft'}
              </Button>
            ) : (
              'Sample mail. Nothing is sent.'
            )
          }
        />
      </div>
      <ShortcutsDialog dialog={dialog} letters={letters} setLetters={setLetters} />
    </div>
  );
}
