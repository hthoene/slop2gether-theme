import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { filterTree, treeBranchIds } from '@slop2gether/theme/components/tree-view.mjs';

export type TreeViewItem = {
  id: string;
  label: string;
  icon?: ReactNode;
  count?: number | string | null;
  countLabel?: string;
  selectable?: boolean;
  children?: readonly TreeViewItem[];
};

export type TreeExpansionOptions = {
  items: readonly TreeViewItem[];
  expansionControls?: boolean;
  searchLabel?: string;
  searchMode?: 'name' | 'path';
  ignoreAccents?: boolean;
  defaultExpandedIds?: readonly string[];
  expandedIds?: ReadonlySet<string>;
  onExpansionChange?: (expanded: Set<string>) => void;
};

type TreePath = { item: TreeViewItem; ancestors: string[] };

function treePath(
  items: readonly TreeViewItem[],
  id: string | null | undefined,
  ancestors: string[] = [],
): TreePath | undefined {
  if (id == null) return;
  for (const item of items) {
    if (item.id === id) return { item, ancestors };
    if (!item.children) continue;
    ancestors.push(item.id);
    const path = treePath(item.children, id, ancestors);
    if (path) return path;
    ancestors.pop();
  }
}

export function focusRow(row: HTMLElement | null | undefined) {
  row?.focus({ preventScroll: true });
  row?.firstElementChild?.scrollIntoView({ block: 'nearest' });
}

function focusAfterAction(button: HTMLButtonElement, last: HTMLElement | null, expand: boolean) {
  const tree = button.closest('.s2g-tree-search');
  const row = last?.isConnected
    ? last
    : tree?.querySelector<HTMLElement>('[role="treeitem"][tabindex="0"]');
  const target = expand ? row : row?.closest<HTMLElement>('[role="tree"] > [role="treeitem"]');
  target?.focus({ preventScroll: true });
  if (target) scrollAfterExpansion(target);
}

function scrollAfterExpansion(target: HTMLElement) {
  requestAnimationFrame(() => {
    if (target.matches(':focus')) target.firstElementChild?.scrollIntoView({ block: 'nearest' });
  });
}

export function useTreeExpansion({
  disabled,
  items,
  defaultExpandedIds,
  expandedIds,
  onExpansionChange,
  searchLabel,
  searchMode,
  ignoreAccents,
  expansionControls,
}: TreeExpansionOptions & { disabled: boolean }) {
  const [localIds, setLocalIds] = useState(() => new Set(defaultExpandedIds));
  const [query, setQuery] = useState('');
  const [filteredIds, setFilteredIds] = useState<Set<string>>();
  const filter = useMemo(
    () => (searchLabel ? filterTree(items, query, searchMode, { ignoreAccents }) : undefined),
    [items, query, searchLabel, searchMode, ignoreAccents],
  );
  const expanded = filter ? (filteredIds ?? filter.branches) : (expandedIds ?? localIds);
  const branches = useMemo(
    () => (expansionControls ? treeBranchIds(items) : undefined),
    [items, expansionControls],
  );
  const input = useRef<HTMLInputElement>(null);
  const lastRow = useRef<HTMLElement | null>(null);
  const [lastMatch, setLastMatch] = useState<string>();
  const matches = useMemo(() => (filter ? Array.from(filter.matches) : []), [filter]);
  const matchIndex = lastMatch === undefined ? -1 : matches.indexOf(lastMatch);
  if (lastMatch !== undefined && matchIndex < 0) setLastMatch(undefined);
  const [jump, setJump] = useState<string>();

  function setExpanded(next: Set<string>) {
    if (disabled) return;
    if (filter) {
      setFilteredIds(next);
      return;
    }
    if (expandedIds === undefined) setLocalIds(next);
    onExpansionChange?.(expandedIds === undefined ? new Set(next) : next);
  }

  function isBranch(item: TreeViewItem) {
    return filter ? filter.branches.has(item.id) : !!item.children?.length;
  }

  function expandSiblings(siblings: readonly TreeViewItem[], current: HTMLElement) {
    const next = new Set(expanded);
    for (const item of siblings) {
      if (isBranch(item)) next.add(item.id);
    }
    if (next.size === expanded.size) return;
    setExpanded(next);
    scrollAfterExpansion(current);
  }

  function toggle(id: string) {
    const next = new Set(expanded);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setExpanded(next);
  }

  function changeQuery(value: string) {
    lastRow.current = null;
    setLastMatch(undefined);
    setFilteredIds(undefined);
    setQuery(value);
  }

  function moveMatch(step: -1 | 1) {
    const count = matches.length;
    if (!count) return;
    const start = step === 1 ? 0 : count - 1;
    const id = matches[matchIndex < 0 ? start : (matchIndex + step + count) % count];
    const path = treePath(items, id);
    if (!path) return;
    if (path.ancestors.some((ancestor) => !expanded.has(ancestor))) {
      setFilteredIds(new Set([...expanded, ...path.ancestors]));
    }
    setJump(id);
  }

  function focusMatch(row: HTMLLIElement | null) {
    if (!row) return;
    setJump(undefined);
    focusRow(row);
  }

  function changeAll(button: HTMLButtonElement, expand: boolean) {
    focusAfterAction(button, lastRow.current, expand);
    setExpanded(expand ? new Set(filter?.branches ?? branches) : new Set());
  }

  return {
    expanded,
    branches,
    isBranch,
    expandSiblings,
    toggle,
    filter,
    input,
    query,
    ignoreAccents,
    changeQuery,
    lastRow,
    setLastMatch,
    matchIndex,
    jump,
    focusMatch,
    moveMatch,
    changeAll,
    setExpanded,
  };
}

const useFocusEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export function useTreeSelection(
  items: readonly TreeViewItem[],
  view: ReturnType<typeof useTreeExpansion>,
  selected: string | null | undefined,
) {
  const { expanded, filter } = view;
  const [focus, setFocus] = useState<{ id: string; tree: HTMLUListElement }>();
  const selection = useMemo(() => treePath(items, selected), [items, selected]);
  const match = selected != null && filter?.matches.has(selected);
  const target = focus?.id ?? (filter && !match ? filter.matches.values().next().value : selected);
  const path = target === selected ? selection : treePath(items, target);
  const collapsed = path?.ancestors.find((id) => !expanded.has(id));
  const tabStop = collapsed ?? path?.item.id ?? items[0]?.id;

  useFocusEffect(() => {
    if (!focus || collapsed === undefined) return;
    const { tree } = focus;
    if (tree.ownerDocument.activeElement === tree.ownerDocument.body) {
      focusRow(tree.querySelector<HTMLElement>('[role="treeitem"][tabindex="0"]'));
    }
  }, [focus, collapsed]);

  const selectedRow = useRef<HTMLLIElement>(null);
  const available =
    selection &&
    selection.item.selectable !== false &&
    (!filter || match || filter.branches.has(selection.item.id));

  const pending = useRef<{ id: string; origin: Element | null } | null>(null);
  useEffect(() => {
    const request = pending.current;
    if (!request) return;
    if (!available || request.id !== selected || request.origin !== document.activeElement) {
      pending.current = null;
    } else if (selectedRow.current) {
      pending.current = null;
      focusRow(selectedRow.current);
    }
  }, [available, selected, expanded]);

  function reveal() {
    if (!available) return;
    if (selectedRow.current) return focusRow(selectedRow.current);
    pending.current = { id: selection.item.id, origin: document.activeElement };
    view.setExpanded(new Set([...expanded, ...selection.ancestors]));
  }

  return { selectedRow, setFocus, tabStop, revealSelection: available ? reveal : undefined };
}
