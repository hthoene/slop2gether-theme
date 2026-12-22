import { useLayoutEffect, useRef, useState } from 'react';
import { Button, Dialog, FormField, TextField, TreeView } from '@slop2gether/react';
import { ArchiveSources, folderTree, locationOf, pathTo, type Entry } from './coast-atlas';

export type Edit =
  | { operation: 'create' | 'rename'; item: Entry }
  | { operation: 'move'; items: Entry[] }
  | { operation: 'batch'; items: Entry[] };

export function renameSelection(items: Entry[]): Edit {
  return items.length > 1 ? { operation: 'batch', items } : { operation: 'rename', item: items[0] };
}

type EditorProps = Exclude<Edit, { operation: 'batch' }> & {
  entries: Entry[];
  draft?: string;
  onDismiss: (draft?: string) => void;
  onSave: (entries: Entry[], items: Entry[], message: string) => void;
};

export function nameKey(name: string) {
  return name.normalize().toLowerCase();
}

function nameProblem(entries: Entry[], item: Entry, parent: string, name: string) {
  if (!name || name === '.' || name === '..') return 'Enter a name other than “.” or “..”.';
  if (/[\\/]/.test(name)) return 'Remove the slash or backslash from the name.';
  if (
    entries.some(
      (other) =>
        other.parent === parent && other.id !== item.id && nameKey(other.name) === nameKey(name),
    )
  )
    return 'That name is already in use in this folder.';
}

export function moveRoots(entries: Entry[], items: Entry[]) {
  const selected = new Set(items.map((item) => item.id));
  return items.filter(
    (item) => !pathTo(entries, item.parent).some((folder) => selected.has(folder.id)),
  );
}

function moveProblem(entries: Entry[], roots: Entry[], parent: string) {
  const path = pathTo(entries, parent);
  const cycle = roots.find((item) => path.includes(item));
  if (cycle) return 'Cannot move “' + cycle.name + '” into itself or one of its subfolders.';
  const names = new Set<string>();
  for (const item of roots) {
    if (names.has(nameKey(item.name)))
      return 'Two selected items are named “' + item.name + '”. Rename one first.';
    names.add(nameKey(item.name));
  }
  const unchanged = roots.find((item) => item.parent === parent);
  if (unchanged) return '“' + unchanged.name + '” is already here. Choose a different folder.';
  const conflict = entries.find((item) => item.parent === parent && names.has(nameKey(item.name)));
  if (conflict) return 'This folder already contains “' + conflict.name + '”.';
}

function applyChange(
  entries: Entry[],
  roots: Entry[],
  operation: Edit['operation'],
  name: string,
  parent: string,
) {
  const modified = new Date().toISOString();
  const next =
    operation === 'create'
      ? [{ id: 'folder-' + entries.length, parent, name, modified }]
      : roots.map((item) => ({
          ...item,
          parent,
          modified,
          name: operation === 'rename' ? name : item.name,
        }));
  const parents = new Set([parent]);
  if (operation === 'move') roots.forEach((item) => parents.add(item.parent));
  const updated = entries.map((other) => {
    const changed = next.find((item) => item.id === other.id);
    if (changed) return changed;
    return parents.has(other.id) ? { ...other, modified } : other;
  });
  if (operation === 'create') updated.push(...next);
  return { updated, next };
}

const commands = { create: 'Create folder', rename: 'Rename', move: 'Move here' };

export function ArchiveEditor(props: EditorProps) {
  const { entries, operation, draft, onDismiss, onSave } = props;
  const roots = operation === 'move' ? moveRoots(entries, props.items) : [props.item];
  const item = roots[0];
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const moving = operation === 'move';
  const creating = operation === 'create';
  const destination = draft && pathTo(entries, draft)[0]?.id === 'atlas' ? draft : item.parent;
  const [value, setValue] = useState(moving ? destination : (draft ?? (creating ? '' : item.name)));
  const [submitted, setSubmitted] = useState(false);
  const parent = creating ? item.id : moving ? value : item.parent;
  const name = moving
    ? props.items.length > 1
      ? props.items.length + ' items'
      : item.name
    : value.trim();
  const error = moving
    ? moveProblem(entries, roots, parent)
    : nameProblem(entries, item, parent, name);
  const title = creating ? 'New folder' : moving ? 'Move ' + name : 'Rename';
  useLayoutEffect(() => {
    dialog.current?.showModal();
    input.current?.select();
  }, []);

  function save() {
    if (error) {
      setSubmitted(true);
      input.current?.focus();
      return;
    }
    const { updated, next } = applyChange(entries, roots, operation, name, parent);
    const verb = creating ? 'Created' : moving ? 'Moved' : 'Renamed to';
    dialog.current?.close();
    onSave(updated, next, verb + ' ' + name);
  }

  return (
    <Dialog
      ref={dialog}
      aria-label={title}
      onClose={(event) =>
        onDismiss(event.currentTarget.returnValue === 'cancel' ? undefined : value)
      }
      stickyActions
    >
      <form
        className="s2g-dialog-form"
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
      >
        <strong className="s2g-dialog-title">{title}</strong>
        <div className="s2g-dialog-body">
          {moving ? (
            <>
              {props.items.length > 1 && <ArchiveSources entries={entries} items={roots} />}
              {roots.length < props.items.length && <p>Selected contents stay in their folders.</p>}
              <TreeView
                aria-label="Destination"
                items={folderTree(entries)}
                defaultExpandedIds={entries
                  .filter((entry) => entry.bytes === undefined)
                  .map((entry) => entry.id)}
                selectedId={parent}
                onSelectionChange={(folder) => setValue(folder.id)}
              />
            </>
          ) : (
            <FormField
              label={creating ? 'Folder name' : 'New name'}
              hint={'In ' + locationOf(entries, parent)}
              error={submitted ? error : undefined}
            >
              <TextField
                ref={input}
                value={value}
                onChange={(event) => setValue(event.target.value)}
              />
            </FormField>
          )}
        </div>
        <div className="s2g-dialog-actions">
          {moving && (
            <p role="status" style={{ flexBasis: '100%' }}>
              To {locationOf(entries, parent)}
              {error && ' · ' + error}
            </p>
          )}
          <Button onClick={() => dialog.current?.close('cancel')}>Cancel</Button>
          <Button variant="primary" type="submit" disabled={moving && !!error}>
            {commands[operation]}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
