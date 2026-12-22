import { Checkbox, FormField, TextField } from '@slop2gether/react';
import { entryIcon, locationOf, pathTo, type ArchiveFilter, type Entry } from './coast-atlas';

export function nameKey(name: string) {
  return name.normalize().toLowerCase();
}

export function nameProblem(entries: Entry[], item: Entry, parent: string, name: string) {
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

export function availableName(taken: Set<string>, item: Entry) {
  const dot = item.bytes === undefined ? -1 : item.name.lastIndexOf('.');
  const stem = dot > 0 ? item.name.slice(0, dot) : item.name;
  const suffix = item.name.slice(stem.length);
  let name = item.name;
  for (let i = 2; taken.has(nameKey(name)); i++) name = stem + ' (' + i + ')' + suffix;
  return name;
}

function moveProblem(entries: Entry[], roots: Entry[], parent: string) {
  const path = pathTo(entries, parent);
  const cycle = roots.find((item) => path.includes(item));
  if (cycle) return 'Cannot move “' + cycle.name + '” into itself or one of its subfolders.';
  const unchanged = roots.find((item) => item.parent === parent);
  if (unchanged) return '“' + unchanged.name + '” is already here. Choose a different folder.';
}

export type MoveChoice = { name: string; skip: boolean };

export function planMove(
  entries: Entry[],
  roots: Entry[],
  parent: string,
  choices: Map<string, MoveChoice>,
) {
  const problem = moveProblem(entries, roots, parent);
  const taken = new Set(
    entries.filter((item) => item.parent === parent).map((item) => nameKey(item.name)),
  );
  const reserved = new Set(taken);
  const duplicates = new Set<string>();
  for (const item of roots) {
    const key = nameKey(item.name);
    if (reserved.has(key)) duplicates.add(key);
    reserved.add(key);
  }

  const seen = new Set(taken);
  const rows = roots.map((item) => {
    const key = nameKey(item.name);
    const suggested = seen.has(key) ? availableName(reserved, item) : item.name;
    reserved.add(nameKey(suggested));
    seen.add(key);
    const id = JSON.stringify([parent, item.id, item.name]);
    const conflict = !problem && duplicates.has(key);
    const choice = (conflict && choices.get(id)) || { name: suggested, skip: false };
    return { item, id, conflict, choice, existing: taken.has(key) };
  });
  const unchanged = rows.filter((row) => !row.conflict).map((row) => row.item);
  const next = rows
    .filter(({ choice }) => !choice.skip)
    .map(({ item, choice }) => ({ ...item, name: choice.name.trim() }));
  const conflicts = rows
    .filter((row) => row.conflict)
    .map((row) => {
      const { item, choice } = row;
      const name = choice.name.trim();
      const duplicate = next.some(
        (other) => other.id !== item.id && nameKey(other.name) === nameKey(name),
      );
      const error = choice.skip
        ? undefined
        : (nameProblem(entries, item, parent, name) ??
          (duplicate ? 'Another selected item uses this name.' : undefined));
      return { ...row, error };
    });
  return { problem, next, conflicts, unchanged };
}

export function recordMove(
  entries: Entry[],
  moved: Entry[],
  filter: ArchiveFilter,
  message: string,
) {
  const destination = moved[0].parent;
  const changes = moved.map(({ id, name: movedName }) => {
    const { parent, name } = entries.find((item) => item.id === id)!;
    return { id, parent, name, movedName };
  });
  return { destination, changes, filter, message };
}

export type ArchiveMove = ReturnType<typeof recordMove>;

export function undoProblem(entries: Entry[], move: ArchiveMove) {
  const parents = new Map(entries.map(({ id, parent }) => [id, parent]));
  for (const change of move.changes) parents.set(change.id, change.parent);
  for (const { id, parent, name, movedName } of move.changes) {
    const current = entries.find((item) => item.id === id);
    if (!current) return '“' + movedName + '” is no longer available.';
    if (pathTo(entries, id)[0].id !== 'atlas') return '“' + current.name + '” is in Trash.';
    if (current.parent !== move.destination) return '“' + current.name + '” has changed folders.';
    if (current.name !== movedName && current.name !== name)
      return '“' + movedName + '” was renamed to “' + current.name + '”.';

    // A folder restored from Trash may now sit inside another moved folder.
    const seen = new Set([id]);
    let ancestor: string | undefined = parent;
    while (ancestor !== 'atlas') {
      if (!ancestor || ancestor === 'trash')
        return (
          'The original folder for “' + name + '” is ' + (ancestor ? 'in Trash.' : 'unavailable.')
        );
      if (seen.has(ancestor)) return 'Returning “' + name + '” would put a folder inside itself.';
      seen.add(ancestor);
      ancestor = parents.get(ancestor);
    }
    if (nameProblem(entries, current, parent, name))
      return '“' + name + '” already exists in ' + locationOf(entries, parent) + '.';
  }
}

export function undoMove(entries: Entry[], move: ArchiveMove) {
  const parents = new Set([move.destination, ...move.changes.map((item) => item.parent)]);
  const modified = new Date().toISOString();
  return entries.map((item) => {
    const original = move.changes.find((change) => change.id === item.id);
    if (original) return { ...item, parent: original.parent, name: original.name };
    return parents.has(item.id) ? { ...item, modified } : item;
  });
}

type ConflictProps = {
  entries: Entry[];
  conflicts: ReturnType<typeof planMove>['conflicts'];
  onChange: (id: string, choice: MoveChoice) => void;
};

export function MoveConflicts({ entries, conflicts, onChange }: ConflictProps) {
  return conflicts.map(({ item, existing, id, choice, error }) => {
    const from = locationOf(entries, item.parent);
    const source = item.name + ' from ' + from;
    return (
      <div key={id} className="atlas-conflict" role="group" aria-label={source}>
        <div className="atlas-source">
          {entryIcon(item)}
          <strong>
            <bdi>{item.name}</bdi>
          </strong>
          <p>
            From <bdi>{from}</bdi>
          </p>
          <p>{existing ? 'Name already in destination' : 'Same name in selection'}</p>
        </div>
        <label>
          <Checkbox
            aria-label={'Skip ' + source}
            checked={choice.skip}
            onChange={(event) => onChange(id, { ...choice, skip: event.target.checked })}
          />
          Skip
        </label>
        <FormField label="Destination name" error={error}>
          <TextField
            aria-label={'Destination name for ' + source}
            value={choice.name}
            disabled={choice.skip}
            onChange={(event) => onChange(id, { ...choice, name: event.target.value })}
          />
        </FormField>
      </div>
    );
  });
}
