import { useRef, useState, type KeyboardEvent } from 'react';
import {
  Button,
  ContextMenu,
  Dialog,
  Highlight,
  SearchField,
  Toolbar,
  TreeView,
} from '@slop2gether/react';
import { ArchiveEditor, type Operation } from './archive-editor';
import {
  ArchiveDetails,
  atlas,
  dateLabel,
  entryIcon,
  extent,
  folderTree,
  glyph,
  locationOf,
  pathTo,
  sorted,
  type Entry,
} from './coast-atlas';
import { archiveStyles } from './archive-styles';

type Edit = { operation: Operation; item: Entry };
type Commands = {
  inspect: (item: Entry) => void;
  navigate: (folder: string, selection?: string) => void;
  edit: (change: Edit) => void;
  select: (id: string) => void;
};

function rowKeys(event: KeyboardEvent<HTMLButtonElement>, item: Entry, commands: Commands) {
  if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
  if (event.key === 'F2') {
    event.preventDefault();
    commands.select(item.id);
    commands.edit({ operation: 'rename', item });
    return;
  }
  const rows = Array.from(
    event.currentTarget.closest('ul')!.querySelectorAll<HTMLButtonElement>('.atlas-entry'),
  );
  const index = rows.indexOf(event.currentTarget);
  const target: Record<string, number> = {
    ArrowDown: index + 1,
    ArrowUp: index - 1,
    Home: 0,
    End: rows.length - 1,
  };
  if (Object.hasOwn(target, event.key)) {
    event.preventDefault();
    const next = rows[target[event.key]];
    if (next) {
      next.focus();
      commands.select(next.value);
    }
  }
}

type RowProps = {
  item: Entry;
  entries: Entry[];
  selected: boolean;
  query: string;
  commands: Commands;
};

function ArchiveRow({ item, entries, selected, query, commands }: RowProps) {
  const folder = item.bytes === undefined;
  return (
    <li data-selected={selected}>
      <ContextMenu
        label={
          'Actions for ' + item.name + (query ? ' in ' + locationOf(entries, item.parent) : '')
        }
        onOpen={() => commands.select(item.id)}
        items={[
          { value: 'details', label: 'Details' },
          ...(query ? [{ value: 'reveal', label: 'Show in folder' }] : []),
          { value: 'rename', label: 'Rename' },
          { value: 'move', label: 'Move to…' },
        ]}
        onAction={(action) => {
          if (action === 'details') commands.inspect(item);
          if (action === 'reveal') commands.navigate(item.parent, item.id);
          if (action === 'rename' || action === 'move') commands.edit({ operation: action, item });
        }}
      >
        <button
          className="atlas-entry"
          value={item.id}
          type="button"
          aria-current={selected || undefined}
          aria-description={folder ? 'Open folder' : 'View details'}
          onKeyDown={(event) => rowKeys(event, item, commands)}
          onClick={() => (folder ? commands.navigate(item.id) : commands.inspect(item))}
        >
          <span>
            {entryIcon(item)}
            <span>
              <bdi>
                <Highlight query={query}>{item.name}</Highlight>
              </bdi>
              {query && <small>{locationOf(entries, item.parent)}</small>}
            </span>
          </span>
          <time dateTime={item.modified}>{dateLabel(item)}</time>
          <span>{extent(entries, item)}</span>
        </button>
      </ContextMenu>
    </li>
  );
}

type ToolsProps = { current: Entry; selected?: Entry; searching: boolean; edit: Commands['edit'] };

function ArchiveTools({ current, selected, searching, edit }: ToolsProps) {
  return (
    <Toolbar
      label="File actions"
      groups={[
        {
          id: 'organize',
          label: 'Organize',
          items: [
            {
              id: 'create',
              label: 'New folder',
              icon: glyph('M2 4h6l2 2h8v10H2z M8 11h4m-2-2v4'),
              disabled: searching,
              onClick: () => edit({ operation: 'create', item: current }),
            },
            {
              id: 'rename',
              label: 'Rename',
              icon: glyph('M3 13 14 2l4 4L7 17l-5 1z M11 5l4 4'),
              disabled: !selected,
              onClick: () => selected && edit({ operation: 'rename', item: selected }),
            },
            {
              id: 'move',
              label: 'Move to',
              icon: glyph('M2 10h15m-6-6 6 6-6 6'),
              disabled: !selected,
              onClick: () => selected && edit({ operation: 'move', item: selected }),
            },
          ],
        },
      ]}
    />
  );
}

export function FileManager() {
  const [entries, setEntries] = useState(atlas);
  const [folder, setFolder] = useState('proofs');
  const [expanded, setExpanded] = useState(new Set(['atlas', 'proofs', 'field']));
  const [selection, setSelection] = useState('bird');
  const [search, setSearch] = useState('');
  const [edit, setEdit] = useState<Edit>();
  const [notice, setNotice] = useState('');
  const drafts = useRef(new Map<string, string>());
  const folders = useRef<HTMLDialogElement>(null);
  const details = useRef<HTMLDialogElement>(null);
  const inspector = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const query = search.trim();
  const path = pathTo(entries, folder);
  const current = path.at(-1)!;
  const rows = sorted(
    entries.filter((item) =>
      query
        ? item.parent && item.name.toLowerCase().includes(query.toLowerCase())
        : item.parent === folder,
    ),
  );
  const selected = rows.find((item) => item.id === selection);
  const draftKey = edit ? edit.operation + '-' + edit.item.id : '';

  function select(id: string) {
    setSelection(id);
    setNotice('');
  }

  function focusEntry(id?: string) {
    requestAnimationFrame(() => {
      const view = list.current;
      const row = view?.querySelector<HTMLButtonElement>(
        id ? '.atlas-entry[aria-current]' : '.atlas-entry',
      );
      (row ?? view)?.focus();
    });
  }

  function navigate(id: string, next = '', data = entries, focus = true) {
    folders.current?.close();
    setExpanded((old) => new Set([...old, ...pathTo(data, id).map((item) => item.id)]));
    setFolder(id);
    setSearch('');
    select(next);
    if (focus) focusEntry(next);
  }

  function inspect(item: Entry) {
    select(item.id);
    if (!inspector.current?.clientWidth) details.current?.showModal();
  }

  const tree = (
    <TreeView
      aria-label="Project folders"
      items={folderTree(entries)}
      selectedId={query ? null : folder}
      expandedIds={expanded}
      onExpansionChange={setExpanded}
      onSelectionChange={(item) => navigate(item.id, '', entries, !!folders.current?.open)}
    />
  );
  const preview = selected ? <ArchiveDetails entries={entries} item={selected} /> : null;

  return (
    <div className="atlas-manager">
      <style>{archiveStyles}</style>
      <div className="atlas-bar">
        <ArchiveTools current={current} selected={selected} searching={!!query} edit={setEdit} />
        <SearchField
          ref={input}
          aria-label="Search Coast atlas"
          placeholder="Search Coast atlas"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            select('');
          }}
          onKeyDown={(event) => {
            if (
              (event.key === 'ArrowDown' || event.key === 'Enter') &&
              !event.nativeEvent.isComposing
            ) {
              event.preventDefault();
              focusEntry();
            }
          }}
        />
      </div>
      <div className="atlas-body">
        <div className="atlas-tree">
          <strong>Folders</strong>
          {tree}
        </div>
        <div className="atlas-browser">
          <nav aria-label="Folder path">
            <Button
              aria-label="Folders"
              title="Folders"
              aria-haspopup="dialog"
              onClick={() => folders.current?.showModal()}
            >
              {entryIcon(current)}
              <span>Folders</span>
            </Button>
            {(query ? path.slice(0, 1) : path).map((item) => (
              <span key={item.id}>
                {item.parent && <span aria-hidden="true">/</span>}
                {item === current && !query ? (
                  <strong aria-current="location">
                    <bdi>{item.name}</bdi>
                  </strong>
                ) : (
                  <button type="button" onClick={() => navigate(item.id)}>
                    <bdi>{item.name}</bdi>
                  </button>
                )}
              </span>
            ))}
            {query && (
              <span>
                <span aria-hidden="true">/</span>
                <strong aria-current="location">Search results</strong>
              </span>
            )}
          </nav>
          <div
            ref={list}
            tabIndex={-1}
            aria-label={query ? 'Search results' : current.name}
            role="region"
          >
            <div className="atlas-columns" aria-hidden="true">
              <span>Name</span>
              <span>Modified</span>
              <span>Size</span>
            </div>
            <ul role="list">
              {rows.map((item) => (
                <ArchiveRow
                  key={item.id}
                  item={item}
                  entries={entries}
                  selected={selected === item}
                  query={query}
                  commands={{ inspect, navigate, edit: setEdit, select }}
                />
              ))}
            </ul>
            {!rows.length &&
              (query ? (
                <p>
                  No matches for “<bdi>{query}</bdi>”.{' '}
                  <Button
                    onClick={() => {
                      setSearch('');
                      input.current?.focus();
                    }}
                  >
                    Clear search
                  </Button>
                </p>
              ) : (
                <p>This folder is empty.</p>
              ))}
          </div>
        </div>
        <div className="atlas-inspector" ref={inspector}>
          <strong>Details</strong>
          {preview ??
            (query ? (
              <p>Select a result to see its details.</p>
            ) : (
              <ArchiveDetails entries={entries} item={current} />
            ))}
        </div>
      </div>
      <div className="atlas-status" role="status">
        <span>
          {notice || (query ? 'Matches in Coast atlas' : current.name)} · {rows.length}{' '}
          {rows.length === 1 ? 'item' : 'items'}
        </span>
        <span>Sample files · Changes reset on reload</span>
      </div>
      <Dialog ref={folders} aria-label="Folders" placement="start">
        <strong className="s2g-dialog-title">Folders</strong>
        {tree}
        <Button onClick={() => folders.current?.close()}>Close</Button>
      </Dialog>
      <Dialog ref={details} aria-label="Details">
        {preview}
        <div className="s2g-dialog-actions">
          <Button onClick={() => details.current?.close()}>Close</Button>
        </div>
      </Dialog>
      {edit && (
        <ArchiveEditor
          {...edit}
          entries={entries}
          draft={drafts.current.get(draftKey)}
          onDismiss={(value) => {
            if (value === undefined) drafts.current.delete(draftKey);
            else drafts.current.set(draftKey, value);
            setEdit(undefined);
          }}
          onSave={(updated, next, message) => {
            drafts.current.delete(draftKey);
            setEdit(undefined);
            setEntries(updated);
            navigate(next.parent, next.id, updated);
            setNotice(message);
          }}
        />
      )}
    </div>
  );
}
