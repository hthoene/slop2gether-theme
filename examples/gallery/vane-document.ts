import {
  formatPath,
  parsePath,
  type LayerListItem,
  type ShapePaint,
  type VectorPath,
} from '@slop2gether/react';
import { cockerel, tailFeathers } from './vane-art';
import { mapPath, movePath, pathBounds } from './vane-geometry';

export type Part = ShapePaint & { path: VectorPath };

/** The parts list holds order, names, visibility and locks. Outlines and metals are kept by ID. */
export type Drawing = {
  layers: readonly LayerListItem[];
  parts: Readonly<Record<string, Part>>;
  selectedIds: readonly string[];
};

export type Entry = {
  id: string;
  name: string;
  part: Part;
  hidden: boolean;
  locked: boolean;
  selected: boolean;
};

export const emptySheet: Drawing = { layers: [], parts: {}, selectedIds: [] };

export function openCockerel(): Drawing {
  const layers = cockerel.map(({ id, name }) => ({ id, label: name }));
  const isTail = (item: LayerListItem) => tailFeathers.includes(item.id);
  const first = layers.findIndex(isTail);
  const tail = { id: 'tail', label: 'Tail', children: layers.filter(isTail) };
  return {
    layers: [
      ...layers.slice(0, first),
      tail,
      ...layers.slice(first).filter((item) => !isTail(item)),
    ],
    parts: Object.fromEntries(
      cockerel.map(({ id, d, fill, stroke, strokeWidth }) => [
        id,
        { path: parsePath(d), fill, stroke, strokeWidth },
      ]),
    ),
    selectedIds: [],
  };
}

/** Every part from top to bottom. Groups pass their state on to their members. */
export function entries({ layers, parts, selectedIds }: Drawing): Entry[] {
  type State = Pick<Entry, 'hidden' | 'locked' | 'selected'>;
  function visit(items: Drawing['layers'], above: State): Entry[] {
    return items.flatMap((item) => {
      const state = {
        hidden: above.hidden || !!item.hidden,
        locked: above.locked || !!item.locked,
        selected: above.selected || selectedIds.includes(item.id),
      };
      if (item.children) return visit(item.children, state);
      return [{ id: item.id, name: item.label, part: parts[item.id], ...state }];
    });
  }
  return visit(layers, { hidden: false, locked: false, selected: false });
}

export function changeParts(
  drawing: Drawing,
  ids: readonly string[],
  change: (part: Part, id: string) => Part,
): Drawing {
  const parts = { ...drawing.parts };
  for (const id of ids) parts[id] = change(parts[id], id);
  return { ...drawing, parts };
}

function mapLayers(
  items: Drawing['layers'],
  change: (item: LayerListItem) => readonly LayerListItem[],
): LayerListItem[] {
  return items.flatMap((item) => {
    if (!item.children) return change(item);
    const children = mapLayers(item.children, change);
    // A group without members disappears with its last part.
    return children.length ? change({ ...item, children }) : [];
  });
}

export function rename(drawing: Drawing, id: string, label: string): Drawing {
  const layers = mapLayers(drawing.layers, (item) => [item.id === id ? { ...item, label } : item]);
  return { ...drawing, layers };
}

export function removeParts(drawing: Drawing, ids: readonly string[]): Drawing {
  const layers = mapLayers(drawing.layers, (item) => (ids.includes(item.id) ? [] : [item]));
  const parts = Object.fromEntries(
    Object.entries(drawing.parts).filter(([id]) => !ids.includes(id)),
  );
  return { layers, parts, selectedIds: [] };
}

function nextNumber(drawing: Drawing) {
  let number = 1;
  while (drawing.parts['part-' + number]) number++;
  return number;
}

export function addPart(drawing: Drawing, part: Part, name = 'Part'): Drawing {
  const number = nextNumber(drawing);
  const id = 'part-' + number;
  return {
    layers: [{ id, label: `${name} ${number}` }, ...drawing.layers],
    parts: { ...drawing.parts, [id]: part },
    selectedIds: [id],
  };
}

export function duplicateParts(drawing: Drawing, chosen: readonly Entry[]): Drawing {
  let next = drawing;
  const added: string[] = [];
  for (const { name, part } of [...chosen].reverse()) {
    next = addPart(next, { ...part, path: movePath(part.path, 12, 12) });
    const [id] = next.selectedIds;
    next = rename(next, id, name.replace(/ copy$/, '') + ' copy');
    added.unshift(id);
  }
  return { ...next, selectedIds: added };
}

export function flipParts(drawing: Drawing, chosen: readonly Entry[]): Drawing {
  const box = pathBounds(chosen.map(({ part }) => part.path));
  if (!box) return drawing;
  const axis = 2 * box.x + box.width;
  return changeParts(
    drawing,
    chosen.map(({ id }) => id),
    (part) => ({ ...part, path: mapPath(part.path, ({ x, y }) => ({ x: axis - x, y })) }),
  );
}

const storageKey = 's2g-weathervane';

export type Saved = { drawing: Drawing; draft: VectorPath; snapping: boolean };

type StoredPart = ShapePaint & { d: string };

/** Paths are stored as SVG data, which stays readable and is checked when it is parsed. */
export function save({ drawing, draft, snapping }: Saved) {
  const parts = Object.entries(drawing.parts).map(([id, { path, ...paint }]) => [
    id,
    { ...paint, d: formatPath(path, 3) },
  ]);
  const value = {
    ...drawing,
    parts: Object.fromEntries(parts),
    draft: formatPath(draft, 3),
    snapping,
  };
  try {
    localStorage.setItem(storageKey, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function load(): Saved | undefined {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) ?? 'null') as
      | (Omit<Drawing, 'parts'> & {
          parts: Record<string, StoredPart>;
          draft: string;
          snapping: boolean;
        })
      | null;
    if (!stored) return;
    const parts = Object.fromEntries(
      Object.entries(stored.parts).map(([id, { d, ...paint }]) => [
        id,
        { ...paint, path: parsePath(d) },
      ]),
    );
    const drawing = { layers: stored.layers, parts, selectedIds: [] };
    if (entries(drawing).some(({ part }) => !part)) return;
    return { drawing, draft: parsePath(stored.draft), snapping: stored.snapping };
  } catch {
    // Unreadable data falls back to the sample drawing.
  }
}

export const forget = () => {
  try {
    localStorage.removeItem(storageKey);
  } catch {
    // Without storage there is nothing to remove.
  }
};
