'use client';

import { forwardRef, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import {
  useTreeExpansion,
  useTreeSelection,
  focusRow,
  type TreeViewItem,
  type TreeExpansionOptions,
} from './tree-expansion.js';
import { Button } from './button.js';
import { FormField } from './form-field.js';
import { Highlight } from './highlight.js';
import { SearchField } from './search-field.js';
import { classes, type ControlProps } from './control.js';
import { matchLabel } from './typeahead.js';
import { useTexts } from './language.js';

export const treeViewTexts = {
  previousMatchLabel: 'Previous match',
  nextMatchLabel: 'Next match',
  expandAllLabel: 'Expand all',
  collapseAllLabel: 'Collapse all',
  formatResults: (count: number) => {
    if (!count) return 'No matches. Try a different search.';
    return count === 1 ? '1 match' : `${count} matches`;
  },
  readOnlyLabel: 'Selection is read-only',
};

export type { TreeViewItem };

type TreeOptions = TreeExpansionOptions & {
  matchControls?: boolean;
  previousMatchLabel?: string;
  nextMatchLabel?: string;
  expandAllLabel?: string;
  collapseAllLabel?: string;
  revealSelectionLabel?: string;
  clearLabel?: string;
  formatResults?: (count: number) => string;
  formatMatchPosition?: (position: number, total: number) => string;
  readOnly?: boolean;
  readOnlyLabel?: string;
  defaultSelectedId?: string;
  selectedId?: string | null;
  onSelectionChange?: (item: TreeViewItem) => void;
};

export type TreeViewProps = Omit<ControlProps<'ul'>, 'children'> &
  TreeOptions & {
    'aria-label': string;
  };

function navigate(
  event: KeyboardEvent<HTMLLIElement>,
  item: TreeViewItem,
  siblings: readonly TreeViewItem[],
  state: TreeState,
) {
  const current = event.currentTarget;
  if (current !== event.target || event.defaultPrevented || event.nativeEvent.isComposing) return;
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  const search = state.search.current;
  if (event.key === '*') {
    event.preventDefault();
    search.prefix = '';
    if (!event.repeat) state.expandSiblings(siblings, current);
    return;
  }
  const tree = current.closest('[role="tree"]');
  if (!tree) return;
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
    if (!event.repeat) state.activate(item);
  } else if (typing) {
    next = matchLabel(rows, index, event, search, (row) => row.ariaLabel, state.ignoreAccents);
  } else return;

  event.preventDefault();
  focusRow(next);
}

type TreeState = ReturnType<typeof useTreeState>;

function renderItems(items: readonly TreeViewItem[], state: TreeState, depth = 0): ReactNode {
  return items.map((item) => {
    const { id, label, icon, count, children } = item;
    const match = state.filter?.matches.has(id);
    const selectedRow = state.selected === id ? state.selectedRow : undefined;
    const branch = state.isBranch(item);
    if (state.filter && !match && !branch) return null;
    const countText = count == null ? undefined : (item.countLabel ?? String(count));
    const lockText = item.selectable === false ? undefined : state.readOnlyLabel;
    const highlight = state.filter?.terms ?? (match ? state.query.trim() : undefined);
    const open = branch ? state.expanded.has(id) : undefined;
    const style: ControlProps<'div'>['style'] = { '--s2g-tree-depth': depth };
    return (
      <li
        key={id}
        ref={state.jump === id ? state.focusMatch : selectedRow}
        role="treeitem"
        data-id={id}
        onKeyDown={(event) => navigate(event, item, items, state)}
        aria-label={label}
        aria-description={[lockText, countText].filter(Boolean).join('. ') || undefined}
        aria-expanded={open}
        aria-selected={item.selectable === false ? undefined : state.selected === id}
        tabIndex={state.tabStop === id ? 0 : -1}
      >
        <div
          className="s2g-tree-row"
          data-match={match || undefined}
          style={style}
          onClick={(event) => {
            event.currentTarget.parentElement?.focus({ preventScroll: true });
            if ((event.target as Element).closest('[data-toggle]')) state.toggle(id);
            else state.activate(item);
          }}
        >
          {open !== undefined && <span data-toggle="" aria-hidden="true" />}
          {icon && <span aria-hidden="true">{icon}</span>}
          <span>
            <bdi>
              {highlight ? (
                <Highlight query={highlight} ignoreAccents={state.ignoreAccents}>
                  {label}
                </Highlight>
              ) : (
                label
              )}
            </bdi>
          </span>
          {count != null && (
            <bdi className="s2g-tree-count" aria-hidden="true">
              {count}
            </bdi>
          )}
        </div>
        {open && children && <ul role="group">{renderItems(children, state, depth + 1)}</ul>}
      </li>
    );
  });
}

function useTreeState({
  items,
  expansionControls,
  matchControls,
  previousMatchLabel,
  nextMatchLabel,
  expandAllLabel,
  collapseAllLabel,
  revealSelectionLabel,
  searchLabel,
  searchMode,
  ignoreAccents,
  clearLabel,
  formatResults,
  formatMatchPosition,
  defaultExpandedIds,
  expandedIds,
  onExpansionChange,
  readOnly,
  readOnlyLabel,
  defaultSelectedId,
  selectedId,
  onSelectionChange,
  ...listProps
}: TreeViewProps) {
  const texts = useTexts('TreeView', treeViewTexts, {
    previousMatchLabel,
    nextMatchLabel,
    expandAllLabel,
    collapseAllLabel,
    formatResults,
    readOnlyLabel,
  });
  const [selection, setSelection] = useState(defaultSelectedId);
  const search = useRef({ prefix: '', time: 0 });
  const selected = selectedId === undefined ? selection : selectedId;
  const disabled = listProps['aria-disabled'] === true || listProps['aria-disabled'] === 'true';
  const view = useTreeExpansion({
    disabled,
    items,
    defaultExpandedIds,
    expandedIds,
    onExpansionChange,
    searchLabel,
    searchMode,
    ignoreAccents,
    expansionControls,
  });
  const targets = useTreeSelection(items, view, selected);

  function activate(item: TreeViewItem) {
    if (disabled) return;
    if (readOnly || item.selectable === false) {
      if (view.isBranch(item)) view.toggle(item.id);
      return;
    }
    if (item.id === selected) return;
    if (selectedId === undefined) setSelection(item.id);
    onSelectionChange?.(item);
  }

  return {
    items,
    listProps,
    disabled,
    readOnlyLabel: readOnly ? texts.readOnlyLabel : undefined,
    selected,
    activate,
    search,
    ...view,
    ...targets,
    matchControls: matchControls && !!searchLabel,
    previousMatchLabel: texts.previousMatchLabel,
    nextMatchLabel: texts.nextMatchLabel,
    expandAllLabel: texts.expandAllLabel,
    collapseAllLabel: texts.collapseAllLabel,
    revealSelectionLabel,
    searchLabel,
    clearLabel,
    resultMessage:
      view.filter &&
      (formatMatchPosition && view.matchIndex >= 0
        ? formatMatchPosition(view.matchIndex + 1, view.filter.matches.size)
        : texts.formatResults(view.filter.matches.size)),
  };
}

function TreeSearch({ state, label }: { state: TreeState; label: string }) {
  return (
    <FormField label={label}>
      <SearchField
        ref={state.input}
        aria-disabled={state.disabled}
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
  const { revealSelection, revealSelectionLabel } = state;
  const ids = state.branches?.size ? Array.from(state.filter?.branches ?? state.branches) : null;
  if (!ids && !revealSelectionLabel && !state.matchControls) return null;

  return (
    <div className="s2g-tree-actions">
      {state.matchControls && (
        <>
          <Button
            aria-disabled={state.disabled}
            disabled={!state.filter?.matches.size}
            onClick={() => state.moveMatch(-1)}
          >
            {state.previousMatchLabel}
          </Button>
          <Button
            aria-disabled={state.disabled}
            disabled={!state.filter?.matches.size}
            onClick={() => state.moveMatch(1)}
          >
            {state.nextMatchLabel}
          </Button>
        </>
      )}
      {ids && (
        <>
          <Button
            aria-disabled={state.disabled}
            disabled={ids.every((id) => state.expanded.has(id))}
            onClick={(event) => state.changeAll(event.currentTarget, true)}
          >
            {state.expandAllLabel}
          </Button>
          <Button
            aria-disabled={state.disabled}
            disabled={!ids.some((id) => state.expanded.has(id))}
            onClick={(event) => state.changeAll(event.currentTarget, false)}
          >
            {state.collapseAllLabel}
          </Button>
        </>
      )}
      {revealSelectionLabel && (
        <Button
          aria-disabled={state.disabled}
          disabled={!revealSelection}
          onClick={revealSelection}
        >
          {revealSelectionLabel}
        </Button>
      )}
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
      data-readonly={props.readOnly || undefined}
      className={classes('s2g-tree-view', className)}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.key !== 'Escape' || event.defaultPrevented || event.nativeEvent.isComposing)
          return;
        if (state.disabled || !state.searchLabel || !state.query) return;
        event.preventDefault();
        state.input.current?.focus();
        state.changeQuery('');
      }}
      onFocus={(event) => {
        state.lastRow.current = event.target;
        const id = event.target.dataset.id;
        if (id !== undefined && state.filter?.matches.has(id)) state.setLastMatch(id);
        state.setFocus(id === undefined ? undefined : { id, tree: event.currentTarget });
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
  if (!state.searchLabel && !state.branches?.size && !state.revealSelectionLabel) return tree;
  return (
    <div className="s2g-tree-search">
      {state.searchLabel && (
        <>
          <TreeSearch state={state} label={state.searchLabel} />
          <div role="status">{state.resultMessage}</div>
        </>
      )}
      <TreeActions state={state} />
      {tree}
    </div>
  );
});
