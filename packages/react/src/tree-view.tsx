import { forwardRef, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import {
  useTreeExpansion,
  visibleTarget,
  type TreeViewItem,
  type TreeExpansionOptions,
} from './tree-expansion.js';
import { Button } from './button.js';
import { FormField } from './form-field.js';
import { Highlight } from './highlight.js';
import { SearchField } from './search-field.js';
import { classes, type ControlProps } from './control.js';

export type { TreeViewItem };

type TreeOptions = TreeExpansionOptions & {
  expandAllLabel?: string;
  collapseAllLabel?: string;
  clearLabel?: string;
  formatResults?: (count: number) => string;
  defaultSelectedId?: string;
  selectedId?: string | null;
  onSelectionChange?: (item: TreeViewItem) => void;
};

export type TreeViewProps = Omit<ControlProps<'ul'>, 'children'> &
  TreeOptions & {
    'aria-label': string;
  };

type Search = { prefix: string; time: number };

function matchLabel(rows: HTMLElement[], index: number, event: KeyboardEvent, search: Search) {
  const letter = event.key.toLocaleLowerCase();
  const previous = event.timeStamp - search.time < 600 ? search.prefix : '';
  search.prefix = previous === letter ? letter : previous + letter;
  search.time = event.timeStamp;
  const start = index + (search.prefix === letter ? 1 : 0);
  for (let offset = 0; offset < rows.length; offset++) {
    const row = rows[(start + offset) % rows.length];
    if (row.ariaLabel?.toLocaleLowerCase().startsWith(search.prefix)) return row;
  }
}

function navigate(event: KeyboardEvent<HTMLLIElement>, item: TreeViewItem, state: TreeState) {
  const current = event.currentTarget;
  if (current !== event.target || event.defaultPrevented || event.nativeEvent.isComposing) return;
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  const tree = current.closest('[role="tree"]');
  if (!tree) return;
  const search = state.search.current;
  const rows = Array.from(tree.querySelectorAll<HTMLElement>('[role="treeitem"]'));
  const index = rows.indexOf(current);
  if (index < 0) return;

  const key = event.key;
  const rtl = getComputedStyle(current).direction === 'rtl';
  const open = key === (rtl ? 'ArrowLeft' : 'ArrowRight');
  const close = key === (rtl ? 'ArrowRight' : 'ArrowLeft');
  const typing = key.length === 1 && key !== ' ';
  if (!typing) search.prefix = '';
  let next: HTMLElement | null | undefined;
  if (key === 'ArrowDown') next = rows[index + 1];
  else if (key === 'ArrowUp') next = rows[index - 1];
  else if (key === 'Home') next = rows[0];
  else if (key === 'End') next = rows.at(-1);
  else if (open) {
    if (current.hasAttribute('aria-expanded')) {
      if (state.expanded.has(item.id)) next = rows[index + 1];
      else state.toggle(item.id);
    }
  } else if (close) {
    if (item.children?.length && state.expanded.has(item.id)) state.toggle(item.id);
    else next = current.parentElement?.closest('[role="treeitem"]');
  } else if (key === 'Enter' || key === ' ') {
    if (!event.repeat) state.select(item);
  } else if (typing) next = matchLabel(rows, index, event, search);
  else return;

  event.preventDefault();
  next?.focus({ preventScroll: true });
  next?.firstElementChild?.scrollIntoView({ block: 'nearest' });
}

type TreeState = ReturnType<typeof useTreeState>;

function renderItems(items: readonly TreeViewItem[], state: TreeState, depth = 0): ReactNode {
  return items.map((item) => {
    const { id, label, icon, children } = item;
    const match = state.filter?.matches.has(id);
    const branch = state.filter ? state.filter.branches.has(id) : children?.length;
    if (state.filter && !match && !branch) return null;
    const open = branch ? state.expanded.has(id) : undefined;
    const style: ControlProps<'div'>['style'] = { '--s2g-tree-depth': depth };
    return (
      <li
        key={id}
        role="treeitem"
        data-id={id}
        onKeyDown={(event) => navigate(event, item, state)}
        aria-label={label}
        aria-expanded={open}
        aria-selected={state.selected === id}
        tabIndex={state.tabStop === id ? 0 : -1}
      >
        <div
          className="s2g-tree-row"
          data-match={match || undefined}
          style={style}
          onClick={(event) => {
            event.currentTarget.parentElement?.focus({ preventScroll: true });
            if ((event.target as Element).closest('[data-toggle]')) state.toggle(id);
            else state.select(item);
          }}
        >
          {open !== undefined && <span data-toggle="" aria-hidden="true" />}
          {icon && <span aria-hidden="true">{icon}</span>}
          <span>
            <bdi>{match ? <Highlight query={state.query.trim()}>{label}</Highlight> : label}</bdi>
          </span>
        </div>
        {open && children && <ul role="group">{renderItems(children, state, depth + 1)}</ul>}
      </li>
    );
  });
}

function useTreeState({
  items,
  expansionControls,
  expandAllLabel = 'Expand all',
  collapseAllLabel = 'Collapse all',
  searchLabel,
  clearLabel,
  formatResults = resultMessage,
  defaultExpandedIds,
  expandedIds,
  onExpansionChange,
  defaultSelectedId,
  selectedId,
  onSelectionChange,
  ...listProps
}: TreeViewProps) {
  const view = useTreeExpansion({
    items,
    defaultExpandedIds,
    expandedIds,
    onExpansionChange,
    searchLabel,
    expansionControls,
  });
  const { expanded, filter } = view;
  const [selection, setSelection] = useState(defaultSelectedId);
  const [focus, setFocus] = useState<string>();
  const search = useRef({ prefix: '', time: 0 });

  const selected = selectedId === undefined ? selection : selectedId;
  const firstMatch = filter?.matches.values().next().value;
  const showMatch = filter && (selected == null || !filter.matches.has(selected));
  const target = focus ?? (showMatch ? firstMatch : selected);
  const visible = target == null ? undefined : visibleTarget(items, expanded, target);
  const tabStop = visible ?? items[0]?.id;

  function select(item: TreeViewItem) {
    if (item.id === selected) return;
    if (selectedId === undefined) setSelection(item.id);
    onSelectionChange?.(item);
  }

  return {
    items,
    listProps,
    selected,
    tabStop,
    select,
    search,
    setFocus,
    ...view,
    expandAllLabel,
    collapseAllLabel,
    searchLabel,
    clearLabel,
    formatResults,
  };
}

function resultMessage(count: number) {
  if (!count) return 'No matches. Try a different search.';
  return count === 1 ? '1 match' : `${count} matches`;
}

function TreeSearch({ state, label }: { state: TreeState; label: string }) {
  return (
    <FormField label={label}>
      <SearchField
        ref={state.input}
        clearLabel={state.clearLabel}
        value={state.query}
        onChange={(event) => state.changeQuery(event.currentTarget.value)}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing || event.altKey || event.ctrlKey || event.metaKey)
            return;
          if (event.key !== 'ArrowDown' && event.key !== 'Enter') return;
          event.preventDefault();
          const tree = event.currentTarget.closest('.s2g-tree-search');
          tree?.querySelector<HTMLElement>('[role="treeitem"][tabindex="0"]')?.focus();
        }}
      />
    </FormField>
  );
}

function TreeActions({ state }: { state: TreeState }) {
  const branches = state.filter?.branches ?? state.branches;
  if (!branches) return null;
  const ids = Array.from(branches);

  return (
    <div className="s2g-tree-actions">
      <Button
        disabled={ids.every((id) => state.expanded.has(id))}
        onClick={(event) => state.changeAll(event.currentTarget, true)}
      >
        {state.expandAllLabel}
      </Button>
      <Button
        disabled={!ids.some((id) => state.expanded.has(id))}
        onClick={(event) => state.changeAll(event.currentTarget, false)}
      >
        {state.collapseAllLabel}
      </Button>
    </div>
  );
}

export const TreeView = forwardRef<HTMLUListElement, TreeViewProps>(function TreeView(props, ref) {
  const state = useTreeState(props);
  const { className, onFocus, onBlur, onKeyDown, ...listProps } = state.listProps;
  if (!state.items.length) return null;
  const tree = (
    <ul
      {...listProps}
      hidden={state.filter?.matches.size === 0 || listProps.hidden}
      ref={ref}
      role="tree"
      className={classes('s2g-tree-view', className)}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.key !== 'Escape' || event.defaultPrevented || event.nativeEvent.isComposing)
          return;
        if (!state.searchLabel || !state.query) return;
        event.preventDefault();
        state.input.current?.focus();
        state.changeQuery('');
      }}
      onFocus={(event) => {
        state.lastRow.current = event.target;
        state.setFocus(event.target.dataset.id);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          state.setFocus(undefined);
          state.search.current.prefix = '';
        }
        onBlur?.(event);
      }}
    >
      {renderItems(state.items, state)}
    </ul>
  );
  if (!state.searchLabel && !state.branches?.size) return tree;
  return (
    <div className="s2g-tree-search">
      {state.searchLabel && (
        <>
          <TreeSearch state={state} label={state.searchLabel} />
          <div role="status">{state.filter && state.formatResults(state.filter.matches.size)}</div>
        </>
      )}
      {!!state.branches?.size && <TreeActions state={state} />}
      {tree}
    </div>
  );
});
