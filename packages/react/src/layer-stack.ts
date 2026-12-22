import type { ReactNode } from 'react';

export type LayerListItem = {
  id: string;
  label: string;
  thumbnail?: ReactNode;
  hidden?: boolean;
  locked?: boolean;
  children?: readonly LayerListItem[];
};

export type LayerListState = {
  items: readonly LayerListItem[];
  selectedIds: readonly string[];
};

export function containsLock(item: LayerListItem): boolean {
  return !!item.locked || !!item.children?.some(containsLock);
}

export function descendants(items: LayerListState['items']): LayerListItem[] {
  return items.flatMap((item) => [item, ...descendants(item.children ?? [])]);
}

function findLevel(
  items: LayerListState['items'],
  id: string,
  locked = false,
):
  | {
      siblings: LayerListState['items'];
      locked: boolean;
    }
  | undefined {
  for (const item of items) {
    if (item.id === id) return { siblings: items, locked };
    if (!item.children) continue;
    const match = findLevel(item.children, id, locked || item.locked);
    if (match) return match;
  }
}

export function replaceLevel(
  items: LayerListState['items'],
  siblings: LayerListState['items'],
  next: LayerListState['items'],
): LayerListState['items'] {
  if (items === siblings) return next;
  return items.map((item) => {
    if (!item.children) return item;
    return { ...item, children: replaceLevel(item.children, siblings, next) };
  });
}

export function selection({ items, selectedIds }: LayerListState) {
  const { siblings = [], locked } = findLevel(items, selectedIds[0]) ?? {};
  const ids = new Set(selectedIds);
  const selected = siblings.filter((item) => ids.has(item.id));
  const first = siblings.indexOf(selected[0]);
  const last = siblings.indexOf(selected[selected.length - 1]);
  const available =
    !locked &&
    first >= 0 &&
    selected.length === ids.size &&
    !siblings.slice(first, last + 1).some(containsLock);
  const group = selected.length === 1 && selected[0].children ? selected[0] : undefined;

  let start = first;
  let end = last;
  while (start > 0 && !containsLock(siblings[start - 1])) start--;
  while (end + 1 < siblings.length && !containsLock(siblings[end + 1])) end++;

  function canMove(to: number) {
    return available && to >= start && to <= end && (to < first || to > last);
  }

  function insert(to: number, entries: LayerListState['items']): LayerListState {
    const rest = siblings.filter((item) => !ids.has(item.id));
    rest.splice(to > last ? to - selected.length + 1 : to, 0, ...entries);
    return {
      items: replaceLevel(items, siblings, rest),
      selectedIds: entries.map((item) => item.id),
    };
  }

  function ungroup() {
    const children = group?.children ?? [];
    return insert(
      first,
      group?.hidden ? children.map((item) => ({ ...item, hidden: true })) : children,
    );
  }

  return { siblings, selected, first, last, available, group, canMove, insert, ungroup };
}

export function groupDetails(items: LayerListState['items'], name: string) {
  const ids = new Set(descendants(items).map((item) => item.id));
  let n = 1;
  while (ids.has('group-' + n)) n++;
  return { id: 'group-' + n, label: name + ' ' + n };
}
