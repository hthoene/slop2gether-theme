import { useLayoutEffect, useRef, useState } from 'react';
import { Button, Dialog, FormField, TextField, TreeView } from '@slop2gether/react';
import { ArchiveSources, folderTree, locationOf, pathTo, type Entry } from './coast-atlas';
import { MoveConflicts, moveRoots, nameProblem, planMove, type MoveChoice } from './archive-move';

export type EditorDraft = {
  value: string;
  choices: Map<string, MoveChoice>;
  review: boolean;
};

export type Edit =
  | { operation: 'create' | 'rename'; item: Entry }
  | { operation: 'move'; items: Entry[] }
  | { operation: 'batch'; items: Entry[] };

export function renameSelection(items: Entry[]): Edit {
  return items.length > 1 ? { operation: 'batch', items } : { operation: 'rename', item: items[0] };
}

type EditorProps = Exclude<Edit, { operation: 'batch' }> & {
  entries: Entry[];
  draft?: EditorDraft;
  onDismiss: (draft?: EditorDraft) => void;
  onSave: (entries: Entry[], items: Entry[], message: string) => void;
};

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

function itemLabel(items: Entry[]) {
  return items.length === 1 ? items[0].name : items.length + ' items';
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
  const destination =
    draft && pathTo(entries, draft.value)[0]?.id === 'atlas' ? draft.value : item.parent;
  const [value, setValue] = useState(
    moving ? destination : (draft?.value ?? (creating ? '' : item.name)),
  );
  const [choices, setChoices] = useState(draft?.choices ?? new Map<string, MoveChoice>());
  const [review, setReview] = useState(draft?.review ?? false);
  const [submitted, setSubmitted] = useState(false);
  const parent = creating ? item.id : moving ? value : item.parent;
  const name = moving ? itemLabel(props.items) : value.trim();
  const plan = moving ? planMove(entries, roots, parent, choices) : undefined;
  const error = plan ? plan.problem : nameProblem(entries, item, parent, name);
  const reviewing = review && !!plan?.conflicts.length;
  const invalid = reviewing && (!plan.next.length || plan.conflicts.some((row) => row.error));
  const title = reviewing
    ? 'Review conflicting names'
    : creating
      ? 'New folder'
      : moving
        ? 'Move ' + name
        : 'Rename';
  useLayoutEffect(() => {
    dialog.current?.showModal();
    input.current?.select();
  }, []);

  useLayoutEffect(() => {
    if (!moving) return;
    const selector = reviewing
      ? '.atlas-conflict input:enabled'
      : '[role="treeitem"][aria-selected="true"]';
    dialog.current?.querySelector<HTMLElement>(selector)?.focus();
  }, [moving, reviewing]);

  function save() {
    if (invalid) return;
    if (plan?.conflicts.length && !reviewing) {
      setReview(true);
      return;
    }
    if (error) {
      setSubmitted(true);
      input.current?.focus();
      return;
    }
    const { updated, next } = applyChange(entries, plan?.next ?? roots, operation, name, parent);
    const verb = creating ? 'Created' : moving ? 'Moved' : 'Renamed to';
    dialog.current?.close();
    const skipped = roots.length - next.length;
    const result = moving
      ? itemLabel(next) + ' to ' + entries.find((entry) => entry.id === parent)!.name
      : name;
    onSave(updated, next, verb + ' ' + result + (skipped ? ' · ' + skipped + ' skipped' : ''));
  }

  return (
    <Dialog
      ref={dialog}
      aria-label={title}
      style={moving ? { '--s2g-dialog-width': '32rem' } : undefined}
      onClose={(event) =>
        onDismiss(
          event.currentTarget.returnValue === 'cancel'
            ? undefined
            : { value, choices, review: reviewing },
        )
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
          {reviewing ? (
            <>
              <div className="atlas-destination">
                <strong>
                  To <bdi>{locationOf(entries, parent)}</bdi>
                </strong>
                <Button onClick={() => setReview(false)}>Change folder</Button>
              </div>
              <MoveConflicts
                entries={entries}
                conflicts={plan.conflicts}
                onChange={(id, choice) => setChoices(new Map(choices).set(id, choice))}
              />
              {plan.unchanged.length > 0 && (
                <>
                  <strong>Moving with original names</strong>
                  <ArchiveSources entries={entries} items={plan.unchanged} />
                </>
              )}
            </>
          ) : moving ? (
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
          {reviewing ? (
            <p role="status" style={{ flexBasis: '100%' }}>
              {plan.next.length} to move · {roots.length - plan.next.length} skipped
              {plan.conflicts.some((row) => row.error) && ' · Check destination names'}
            </p>
          ) : (
            moving && (
              <p role="status" style={{ flexBasis: '100%' }}>
                To {locationOf(entries, parent)}
                {error && ' · ' + error}
                {!!plan?.conflicts.length && ' · Conflicting names'}
              </p>
            )
          )}
          <Button onClick={() => dialog.current?.close('cancel')}>Cancel</Button>
          <Button variant="primary" type="submit" disabled={moving && (!!error || invalid)}>
            {plan?.conflicts.length && !reviewing ? 'Review names' : commands[operation]}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
