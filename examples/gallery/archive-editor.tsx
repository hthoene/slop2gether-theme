import { useLayoutEffect, useRef, useState } from 'react';
import { Button, Dialog, FormField, TextField, TreeView } from '@slop2gether/react';
import { folderTree, locationOf, pathTo, type Entry } from './coast-atlas';

export type Operation = 'create' | 'rename' | 'move';

type EditorProps = {
  entries: Entry[];
  item: Entry;
  operation: Operation;
  draft?: string;
  onDismiss: (draft?: string) => void;
  onSave: (entries: Entry[], item: Entry, message: string) => void;
};

function problem(
  entries: Entry[],
  item: Entry,
  operation: Operation,
  parent: string,
  name: string,
) {
  if (operation === 'move') {
    if (parent === item.parent) return 'Choose a different folder.';
    if (pathTo(entries, parent).some((folder) => folder.id === item.id))
      return 'A folder cannot move into itself or one of its subfolders.';
  }
  if (!name || name === '.' || name === '..') return 'Enter a name other than “.” or “..”.';
  if (/[\\/]/.test(name)) return 'Remove the slash or backslash from the name.';
  if (
    entries.some(
      (other) =>
        other.parent === parent &&
        other.id !== item.id &&
        other.name.normalize().toLowerCase() === name.normalize().toLowerCase(),
    )
  )
    return 'That name is already in use in this folder.';
}

function applyChange(
  entries: Entry[],
  item: Entry,
  operation: Operation,
  name: string,
  parent: string,
) {
  const modified = new Date().toISOString();
  const next =
    operation === 'create'
      ? { id: 'folder-' + entries.length, parent, name, modified }
      : { ...item, parent, name, modified };
  const updated = entries.map((other) => {
    if (other.id === next.id) return next;
    if (other.id === parent || (operation === 'move' && other.id === item.parent))
      return { ...other, modified };
    return other;
  });
  if (operation === 'create') updated.push(next);
  return { updated, next };
}

const commands = { create: 'Create folder', rename: 'Rename', move: 'Move here' };

export function ArchiveEditor({ entries, item, operation, draft, onDismiss, onSave }: EditorProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const moving = operation === 'move';
  const creating = operation === 'create';
  const [value, setValue] = useState(draft ?? (creating ? '' : moving ? item.parent : item.name));
  const [submitted, setSubmitted] = useState(false);
  const parent = creating ? item.id : moving ? value : item.parent;
  const name = moving ? item.name : value.trim();
  const error = problem(entries, item, operation, parent, name);
  const title = creating ? 'New folder' : moving ? 'Move ' + item.name : 'Rename';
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
    const { updated, next } = applyChange(entries, item, operation, name, parent);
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
            <TreeView
              aria-label="Destination"
              items={folderTree(entries)}
              defaultExpandedIds={entries
                .filter((entry) => entry.bytes === undefined)
                .map((entry) => entry.id)}
              selectedId={parent}
              onSelectionChange={(folder) => setValue(folder.id)}
            />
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
