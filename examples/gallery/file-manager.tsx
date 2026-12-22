import { useRef, useState } from 'react';
import {
  Button,
  Dialog,
  SearchField,
  SegmentedControl,
  TreeView,
  type BatchRenameRule,
} from '@slop2gether/react';
import { recordMove, undoMove, undoProblem, type ArchiveMove } from './archive-move';
import { ArchiveRename } from './archive-rename';
import { ArchiveEditor, type Edit, type EditorDraft } from './archive-editor';
import {
  ArchiveDetails,
  ArchiveSources,
  archiveTypes,
  glyph,
  atlas,
  entryIcon,
  folderTree,
  pathTo,
  type ArchiveFilter,
  type ArchiveType,
  type Entry,
} from './coast-atlas';
import { ArchiveDiscussions, type ReviewDialogs } from './archive-discussions';
import { archiveStyles } from './archive-styles';
import { useArchiveHistory } from './archive-history';
import { ArchiveColumns, ArchiveRow } from './archive-selection';
import { ArchiveTools, trashIcon } from './archive-tools';
import { planRestore, RestoreDialog, trashSelection } from './archive-trash';

function selectionKey(action: string, items: Entry[]) {
  const ids = items.map((item) => item.id).sort();
  return action + '-' + ids.join(',');
}

export function FileManager() {
  const [entries, setEntries] = useState(atlas);
  const [restoreItems, setRestoreItems] = useState<Entry[]>([]);
  const [edit, setEdit] = useState<Edit>();
  const [lastMove, setLastMove] = useState<ArchiveMove>();
  const problem = lastMove && undoProblem(entries, lastMove);
  const [notice, setNotice] = useState('');
  const renameDrafts = useRef(new Map<string, BatchRenameRule>());
  const editDrafts = useRef(new Map<string, EditorDraft>());
  const restoreDrafts = useRef(new Map<string, string>());
  const folders = useRef<HTMLDialogElement>(null);
  const reviews = useRef<ReviewDialogs>({});
  const details = useRef<HTMLDialogElement>(null);
  const inspector = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const {
    location,
    list,
    expanded,
    setExpanded,
    filter,
    rows,
    findRows,
    selection,
    visit,
    changeSort,
    changeSearch,
    changeType,
    finishSearch,
    back,
    forward,
    resetFolder,
  } = useArchiveHistory(entries, () => setNotice(''));
  const { inTrash, folder } = location;
  const { query, type, filtered } = filter;
  const typeLabel = archiveTypes.find((item) => item.value === type)!.label;
  const resultsLabel = query || type === 'all' ? 'Search results' : typeLabel;
  const searchLabel = inTrash ? 'Search Trash' : 'Search Coast atlas';
  const trashed = entries.filter((item) => item.original);
  const path = pathTo(entries, folder);
  const current = path.at(-1)!;
  const selected = selection.items;
  const restoreKey = selectionKey('restore', restoreItems);
  const draftKey =
    edit && 'items' in edit
      ? selectionKey(edit.operation, edit.items)
      : edit
        ? edit.operation + '-' + edit.item.id
        : '';

  function focusEntry(id?: string) {
    requestAnimationFrame(() => {
      const view = list.current;
      const row = view?.querySelector<HTMLButtonElement>(
        id ? '.atlas-entry[value="' + id + '"]' : '.atlas-entry',
      );
      (row ?? view)?.focus();
    });
  }

  function navigate(
    id: string,
    ids: string[] = [],
    { data = entries, focus = true, files = { search: '', type: 'all' } as ArchiveFilter } = {},
  ) {
    folders.current?.close();
    visit({ ...location, inTrash: false, folder: id, files }, ids, data);
    if (focus) focusEntry(ids[0]);
  }

  function undo() {
    if (!lastMove || problem) return;
    const updated = undoMove(entries, lastMove);
    const ids = lastMove.changes.map((item) => item.id);
    setEntries(updated);
    setLastMove(undefined);
    navigate(lastMove.changes[0].parent, ids, {
      data: updated,
      files: !inTrash && filtered ? location.files : lastMove.filter,
    });
    setNotice(
      'Move undone for ' + (ids.length === 1 ? lastMove.changes[0].name : ids.length + ' items'),
    );
  }

  function toggleTrash() {
    visit({ ...location, inTrash: !inTrash });
    focusEntry();
  }

  function finishTransfer(updated: Entry[], items: Entry[]) {
    const remaining = rows.filter((item) =>
      inTrash ? !items.includes(item) : pathTo(updated, item.id)[0].id === 'atlas',
    );
    const index = rows.findIndex((item) => items.includes(item));
    setEntries(updated);
    selection.select([]);
    focusEntry((remaining[index] ?? remaining.at(-1))?.id);
    const label = items.length === 1 ? items[0].name : items.length + ' items';
    setNotice(inTrash ? 'Restored ' + label : 'Moved ' + label + ' to Trash');
  }

  function trash(items: Entry[]) {
    const { updated, roots } = trashSelection(entries, items);
    if (pathTo(updated, folder)[0].id !== 'atlas') resetFolder();
    finishTransfer(updated, roots);
  }

  function restore(items: Entry[], choose = false) {
    const { updated, review } = planRestore(entries, items);
    if (choose || review) setRestoreItems(items);
    else {
      restoreDrafts.current.delete(selectionKey('restore', items));
      finishTransfer(updated, items);
    }
  }

  function inspect(item: Entry) {
    selection.select([item.id]);
    if (inspector.current?.clientWidth) focusEntry(item.id);
    else details.current?.showModal();
  }

  const tree = (
    <TreeView
      aria-label="Project folders"
      items={folderTree(entries)}
      selectedId={inTrash || filtered ? null : folder}
      expandedIds={expanded}
      onExpansionChange={setExpanded}
      onSelectionChange={(item) => navigate(item.id, [], { focus: !!folders.current?.open })}
    />
  );
  const preview =
    selected.length === 1 ? (
      <ArchiveDetails
        entries={entries}
        item={selected[0]}
        review={(proof) => reviews.current[proof]?.showModal()}
        compare={() => reviews.current.survey?.showModal()}
      />
    ) : null;

  return (
    <div className="atlas-manager">
      <style>{archiveStyles}</style>
      <div className="atlas-bar">
        <ArchiveTools
          current={current}
          selected={selected}
          searching={filtered}
          edit={setEdit}
          inTrash={inTrash}
          trash={trash}
          restore={restore}
        />
        <div className="atlas-search">
          <SearchField
            ref={input}
            aria-label={searchLabel}
            placeholder={searchLabel}
            value={filter.search}
            onChange={(event) => changeSearch(event.target.value)}
            onBlur={finishSearch}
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
          <Button aria-haspopup="dialog" onClick={() => reviews.current.list?.showModal()}>
            {glyph('M2 3h16v11H8l-5 4v-4H2z M6 7h8 M6 10h5')} Discussions
          </Button>
          <Button onClick={toggleTrash}>
            {inTrash ? (
              'Back to files'
            ) : (
              <>
                {trashIcon} Trash ({trashed.length})
              </>
            )}
          </Button>
        </div>
      </div>
      <div className="atlas-body">
        <div className="atlas-tree">
          <strong>Folders</strong>
          {tree}
        </div>
        <div className="atlas-browser">
          <nav aria-label="Folder path">
            <div className="atlas-history">
              <Button aria-label="Back" title="Back" aria-disabled={!back} onClick={back}>
                {glyph('M17 10H3m6-6-6 6 6 6')}
              </Button>
              <Button
                aria-label="Forward"
                title="Forward"
                aria-disabled={!forward}
                onClick={forward}
              >
                {glyph('M3 10h14m-6-6 6 6-6 6')}
              </Button>
            </div>
            <Button
              aria-label="Folders"
              title="Folders"
              aria-haspopup="dialog"
              onClick={() => folders.current?.showModal()}
            >
              {entryIcon(current)}
              <span>Folders</span>
            </Button>
            <div className="atlas-path">
              {inTrash ? (
                <strong aria-current="location">Trash</strong>
              ) : (
                (filtered ? path.slice(0, 1) : path).map((item) => (
                  <span key={item.id}>
                    {item.parent && <span aria-hidden="true">/</span>}
                    {item === current && !filtered ? (
                      <strong aria-current="location">
                        <bdi>{item.name}</bdi>
                      </strong>
                    ) : (
                      <button type="button" onClick={() => navigate(item.id)}>
                        <bdi>{item.name}</bdi>
                      </button>
                    )}
                  </span>
                ))
              )}
              {!inTrash && filtered && (
                <span>
                  <span aria-hidden="true">/</span>
                  <strong aria-current="location">{resultsLabel}</strong>
                </span>
              )}
            </div>
          </nav>
          <SegmentedControl
            className="atlas-types"
            label="File type"
            items={archiveTypes}
            value={type}
            onValueChange={(value) => changeType(value as ArchiveType)}
          />
          {lastMove && (
            <div className="atlas-undo">
              <div role="status">
                <bdi>{lastMove.message}</bdi>
                {problem && (
                  <p>
                    Cannot undo. <bdi>{problem}</bdi>
                  </p>
                )}
              </div>
              <Button disabled={!!problem} onClick={undo}>
                Undo move
              </Button>
            </div>
          )}
          <div
            ref={list}
            tabIndex={-1}
            aria-label={inTrash ? 'Trash' : filtered ? resultsLabel : current.name}
            role="region"
            onKeyDown={(event) => {
              if (event.defaultPrevented || (event.target as Element).closest('[role=menu]'))
                return;
              if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'a') {
                event.preventDefault();
                selection.all();
              }
              if (
                !inTrash &&
                !event.altKey &&
                !event.shiftKey &&
                ((!event.ctrlKey && !event.metaKey && event.key === 'Delete') ||
                  (event.metaKey && event.key === 'Backspace'))
              ) {
                event.preventDefault();
                if (event.repeat) return;
                const target = event.target as Element;
                const id = target
                  .closest('li')
                  ?.querySelector<HTMLButtonElement>('.atlas-entry')?.value;
                const focused = rows.find((item) => item.id === id);
                if (selected.length) trash(selected);
                else if (focused) trash([focused]);
              }
              if (event.key === 'Escape' && selected.length) {
                event.preventDefault();
                selection.select([]);
              }
            }}
          >
            <ArchiveColumns
              selection={selection}
              count={rows.length}
              sort={location.sort}
              onSort={changeSort}
            />
            <ul role="list">
              {rows.map((item) => (
                <ArchiveRow
                  key={item.id}
                  item={item}
                  entries={entries}
                  selection={selection}
                  query={query}
                  filtered={filtered}
                  trash={trash}
                  restore={restore}
                  inspect={inspect}
                  navigate={navigate}
                  edit={setEdit}
                />
              ))}
            </ul>
            {!rows.length &&
              (filtered ? (
                <div className="atlas-empty">
                  <p>
                    {type === 'all' ? 'No matches' : 'No ' + typeLabel.toLowerCase()}
                    {query ? (
                      <>
                        {' '}
                        for “<bdi>{query}</bdi>”
                      </>
                    ) : (
                      ' in ' + (inTrash ? 'Trash' : 'Coast atlas')
                    )}
                    .
                  </p>
                  {query && (
                    <Button
                      onClick={() => {
                        changeSearch('');
                        input.current?.focus();
                      }}
                    >
                      Clear search
                    </Button>
                  )}
                  {type !== 'all' && (
                    <Button
                      onClick={() => {
                        changeType('all');
                        focusEntry();
                      }}
                    >
                      Show all types
                    </Button>
                  )}
                </div>
              ) : (
                <p>{inTrash ? 'Trash is empty.' : 'This folder is empty.'}</p>
              ))}
          </div>
        </div>
        <div className="atlas-inspector" ref={inspector}>
          <strong>Details</strong>
          {selected.length > 1 ? (
            <div className="atlas-details">
              <strong>{selected.length} selected</strong>
              <ArchiveSources entries={entries} items={selected} />
            </div>
          ) : (
            (preview ??
            (inTrash ? (
              <p>Select an item to see its original location and details.</p>
            ) : filtered ? (
              <p>Select a result to see its details.</p>
            ) : (
              <ArchiveDetails entries={entries} item={current} />
            )))
          )}
        </div>
      </div>
      <div className="atlas-status" role="status">
        <span>
          {notice || (inTrash ? 'Trash' : filtered ? 'Coast atlas' : current.name)} · {rows.length}{' '}
          {filtered
            ? rows.length === 1
              ? 'match'
              : 'matches'
            : rows.length === 1
              ? 'item'
              : 'items'}
          {selected.length > 0 && ' · ' + selected.length + ' selected'}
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
      <ArchiveDiscussions
        entries={entries}
        dialogs={reviews}
        onRestore={(modified, bytes) =>
          setEntries(
            entries.map((entry) => (entry.id === 'survey' ? { ...entry, modified, bytes } : entry)),
          )
        }
      />
      {restoreItems.length > 0 && (
        <RestoreDialog
          entries={entries}
          items={restoreItems}
          draft={restoreDrafts.current.get(restoreKey)}
          onDismiss={(value) => {
            if (value === undefined) restoreDrafts.current.delete(restoreKey);
            else restoreDrafts.current.set(restoreKey, value);
            setRestoreItems([]);
          }}
          onRestore={(updated) => {
            restoreDrafts.current.delete(restoreKey);
            finishTransfer(updated, restoreItems);
            setRestoreItems([]);
          }}
        />
      )}
      {edit?.operation === 'batch' && (
        <ArchiveRename
          items={edit.items}
          entries={entries}
          draft={renameDrafts.current.get(draftKey)}
          onDismiss={(rule) => {
            if (rule) renameDrafts.current.set(draftKey, rule);
            else renameDrafts.current.delete(draftKey);
            setEdit(undefined);
          }}
          onSave={(updated, count) => {
            renameDrafts.current.delete(draftKey);
            setEdit(undefined);
            setEntries(updated);
            const ids = new Set(edit.items.map((item) => item.id));
            const remaining = findRows(updated).filter((item) => ids.has(item.id));
            selection.select(remaining.map((item) => item.id));
            focusEntry(remaining[0]?.id);
            setNotice('Renamed ' + count + (count === 1 ? ' item' : ' items'));
          }}
        />
      )}
      {edit && edit.operation !== 'batch' && (
        <ArchiveEditor
          {...edit}
          entries={entries}
          draft={editDrafts.current.get(draftKey)}
          onDismiss={(value) => {
            if (value === undefined) editDrafts.current.delete(draftKey);
            else editDrafts.current.set(draftKey, value);
            setEdit(undefined);
          }}
          onSave={(updated, next, message) => {
            editDrafts.current.delete(draftKey);
            setEdit(undefined);
            setEntries(updated);
            navigate(
              next[0].parent,
              next.map((item) => item.id),
              { data: updated },
            );
            if (edit.operation === 'move') {
              setLastMove(recordMove(entries, next, location.files, message));
            } else setNotice(message);
          }}
        />
      )}
    </div>
  );
}
