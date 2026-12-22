import { useLayoutEffect, useRef, useState } from 'react';
import { Button, Dialog, TreeView } from '@slop2gether/react';
import { folderTree, locationOf, pathTo, type Entry } from './coast-atlas';
import { moveRoots, nameKey } from './archive-editor';

export function trashSelection(entries: Entry[], items: Entry[]) {
  const roots = moveRoots(entries, items);
  const updated = entries.map((item) =>
    roots.includes(item)
      ? {
          ...item,
          parent: 'trash',
          original: { parent: item.parent, location: locationOf(entries, item.parent) },
        }
      : item,
  );
  return { updated, roots };
}

function availableName(entries: Entry[], parent: string, item: Entry) {
  const taken = new Set(
    entries.filter((other) => other.parent === parent).map((other) => nameKey(other.name)),
  );
  const dot = item.bytes === undefined ? -1 : item.name.lastIndexOf('.');
  const stem = dot > 0 ? item.name.slice(0, dot) : item.name;
  const suffix = item.name.slice(stem.length);
  let name = item.name;
  for (let i = 2; taken.has(nameKey(name)); i++) name = stem + ' (' + i + ')' + suffix;
  return name;
}

export function planRestore(entries: Entry[], items: Entry[], destination?: string) {
  const updated = entries.slice();
  const changes = items.map((item) => {
    const original = item.original!;
    const root = pathTo(entries, original.parent)[0];
    const missing = root.id !== 'atlas' && !items.includes(root);
    const parent = destination ?? (missing ? 'atlas' : original.parent);
    const name = availableName(updated, parent, item);
    updated[entries.indexOf(item)] = { ...item, original: undefined, parent, name };
    return { item, original, missing, name, parent };
  });
  const review = changes.some(
    ({ item, original, missing, name, parent }) =>
      missing || item.name !== name || locationOf(updated, parent) !== original.location,
  );
  return { updated, changes, review };
}

type RestoreProps = {
  entries: Entry[];
  items: Entry[];
  draft?: string;
  onDismiss: (draft?: string) => void;
  onRestore: (updated: Entry[]) => void;
};

export function RestoreDialog({ entries, items, draft, onDismiss, onRestore }: RestoreProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [destination, setDestination] = useState(
    draft && pathTo(entries, draft)[0]?.id === 'atlas' ? draft : undefined,
  );
  const { updated, changes } = planRestore(entries, items, destination);
  useLayoutEffect(() => {
    dialog.current?.showModal();
  }, []);
  return (
    <Dialog
      ref={dialog}
      aria-label="Restore from Trash"
      stickyActions
      onClose={(event) =>
        onDismiss(event.currentTarget.returnValue === 'cancel' ? undefined : destination)
      }
    >
      <strong className="s2g-dialog-title">Restore from Trash</strong>
      <div className="s2g-dialog-body" role="region" aria-label="Restore options" tabIndex={0}>
        <div className="atlas-details" role="status">
          {changes.map(({ item, original, missing, name, parent }) => (
            <div key={item.id}>
              <strong>
                <bdi>{item.name}</bdi>
              </strong>
              <p>
                From <bdi>{original.location}</bdi>
              </p>
              {missing && <p>The original folder is in Trash.</p>}
              <div>
                Restore to <bdi>{locationOf(updated, parent)}</bdi>
              </div>
              {name !== item.name && (
                <div>
                  Name in use. Restore as{' '}
                  <strong>
                    <bdi>{name}</bdi>
                  </strong>
                  .
                </div>
              )}
            </div>
          ))}
        </div>
        <strong>Choose a folder for {items.length > 1 ? 'all items' : 'this item'}</strong>
        <TreeView
          aria-label="Destination"
          items={folderTree(entries)}
          defaultExpandedIds={entries
            .filter((entry) => entry.bytes === undefined)
            .map((entry) => entry.id)}
          selectedId={destination ?? null}
          onSelectionChange={(folder) => setDestination(folder.id)}
        />
        {destination && (
          <Button onClick={() => setDestination(undefined)}>Reset destination</Button>
        )}
      </div>
      <div className="s2g-dialog-actions">
        <Button onClick={() => dialog.current?.close('cancel')}>Cancel</Button>
        <Button
          variant="primary"
          onClick={() => {
            dialog.current?.close();
            onRestore(updated);
          }}
        >
          Restore
        </Button>
      </div>
    </Dialog>
  );
}
