import { useMemo, useRef, useState, type ReactNode } from 'react';
import { filterTree, treeBranchIds } from '@slop2gether/theme/components/tree-view.mjs';

export type TreeViewItem = {
  id: string;
  label: string;
  icon?: ReactNode;
  children?: readonly TreeViewItem[];
};

export type TreeExpansionOptions = {
  items: readonly TreeViewItem[];
  expansionControls?: boolean;
  searchLabel?: string;
  defaultExpandedIds?: readonly string[];
};

export function visibleTarget(
  items: readonly TreeViewItem[],
  expanded: Set<string>,
  id: string,
): string | undefined {
  for (const item of items) {
    if (item.id === id) return id;
    if (!item.children) continue;
    const child = visibleTarget(item.children, expanded, id);
    if (child !== undefined) return expanded.has(item.id) ? child : item.id;
  }
}

function focusAfterAction(button: HTMLButtonElement, last: HTMLElement | null, expand: boolean) {
  const tree = button.closest('.s2g-tree-search');
  const row = last?.isConnected
    ? last
    : tree?.querySelector<HTMLElement>('[role="treeitem"][tabindex="0"]');
  const target = expand ? row : row?.closest<HTMLElement>('[role="tree"] > [role="treeitem"]');
  target?.focus({ preventScroll: true });
  requestAnimationFrame(() => {
    if (target?.matches(':focus')) target.firstElementChild?.scrollIntoView({ block: 'nearest' });
  });
}

export function useTreeExpansion({
  items,
  defaultExpandedIds,
  searchLabel,
  expansionControls,
}: TreeExpansionOptions) {
  const [expandedIds, setExpandedIds] = useState(() => new Set(defaultExpandedIds));
  const [query, setQuery] = useState('');
  const [filteredIds, setFilteredIds] = useState<Set<string>>();
  const filter = useMemo(
    () => (searchLabel ? filterTree(items, query) : undefined),
    [items, query, searchLabel],
  );
  const expanded = filter ? (filteredIds ?? filter.branches) : expandedIds;
  const setExpanded = filter ? setFilteredIds : setExpandedIds;
  const branches = useMemo(
    () => (expansionControls ? treeBranchIds(items) : undefined),
    [items, expansionControls],
  );
  const input = useRef<HTMLInputElement>(null);
  const lastRow = useRef<HTMLElement | null>(null);

  function toggle(id: string) {
    const next = new Set(expanded);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setExpanded(next);
  }

  function changeQuery(value: string) {
    lastRow.current = null;
    setFilteredIds(undefined);
    setQuery(value);
  }

  function changeAll(button: HTMLButtonElement, expand: boolean) {
    focusAfterAction(button, lastRow.current, expand);
    setExpanded(expand ? new Set(filter?.branches ?? branches) : new Set());
  }

  return { expanded, branches, toggle, filter, input, query, changeQuery, lastRow, changeAll };
}
