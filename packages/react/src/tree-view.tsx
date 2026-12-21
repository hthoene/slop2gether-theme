import { forwardRef, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';

export type TreeViewItem = {
  id: string;
  label: string;
  icon?: ReactNode;
  children?: readonly TreeViewItem[];
};

type TreeOptions = {
  items: readonly TreeViewItem[];
  defaultExpandedIds?: readonly string[];
  defaultSelectedId?: string;
  selectedId?: string | null;
  onSelectionChange?: (item: TreeViewItem) => void;
};

export type TreeViewProps = Omit<ControlProps<'ul'>, 'children'> &
  TreeOptions & {
    'aria-label': string;
  };

function visibleTarget(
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
    if (item.children?.length) {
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
    const open = children?.length ? state.expanded.has(id) : undefined;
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
            <bdi>{label}</bdi>
          </span>
        </div>
        {open && children && <ul role="group">{renderItems(children, state, depth + 1)}</ul>}
      </li>
    );
  });
}

function useTreeState({
  items,
  defaultExpandedIds,
  defaultSelectedId,
  selectedId,
  onSelectionChange,
  ...listProps
}: TreeViewProps) {
  const [expanded, setExpanded] = useState(() => new Set(defaultExpandedIds));
  const [selection, setSelection] = useState(defaultSelectedId);
  const [focus, setFocus] = useState<string>();
  const search = useRef({ prefix: '', time: 0 });

  const selected = selectedId === undefined ? selection : selectedId;
  const target = focus ?? selected;
  const visible = target == null ? undefined : visibleTarget(items, expanded, target);
  const tabStop = visible ?? items[0]?.id;

  function toggle(id: string) {
    const next = new Set(expanded);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setExpanded(next);
  }

  function select(item: TreeViewItem) {
    if (item.id === selected) return;
    if (selectedId === undefined) setSelection(item.id);
    onSelectionChange?.(item);
  }

  return { items, listProps, expanded, selected, tabStop, toggle, select, search, setFocus };
}

export const TreeView = forwardRef<HTMLUListElement, TreeViewProps>(function TreeView(props, ref) {
  const state = useTreeState(props);
  const { className, onFocus, onBlur, ...listProps } = state.listProps;
  if (!state.items.length) return null;
  return (
    <ul
      {...listProps}
      ref={ref}
      role="tree"
      className={classes('s2g-tree-view', className)}
      onFocus={(event) => {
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
});
