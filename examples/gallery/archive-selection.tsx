import { useState, type KeyboardEvent } from 'react';
import { Button, Checkbox, ContextMenu, Highlight } from '@slop2gether/react';
import {
  dateLabel,
  entryIcon,
  extent,
  glyph,
  locationOf,
  type ArchiveSort,
  type Entry,
} from './coast-atlas';
import { renameSelection, type Edit } from './archive-editor';

export function useArchiveSelection(rows: Entry[], onChange: () => void) {
  const [{ ids, anchor }, setSelection] = useState({ ids: ['bird'], anchor: 'bird' });
  const items = rows.filter((item) => ids.includes(item.id));

  function select(next: string[], start = next[0]) {
    setSelection({ ids: next, anchor: start ?? '' });
    onChange();
  }

  function toggle(id: string) {
    const next = ids.includes(id) ? ids.filter((key) => key !== id) : [...ids, id];
    select(next, next.includes(id) ? id : next.at(-1));
  }

  function range(id: string, additive = false, from = id) {
    const start = anchor || from;
    const a = rows.findIndex((entry) => entry.id === start);
    const b = rows.findIndex((entry) => entry.id === id);
    const span = rows.slice(Math.min(a, b), Math.max(a, b) + 1).map((entry) => entry.id);
    select(additive ? [...new Set([...ids, ...span])] : span, start);
  }

  function all() {
    select(rows.map((item) => item.id));
  }

  return { items, anchor, select, toggle, range, all };
}

type Selection = ReturnType<typeof useArchiveSelection>;

type ColumnProps = {
  selection: Selection;
  count: number;
  sort: ArchiveSort;
  onSort: (sort: ArchiveSort) => void;
};

export function ArchiveColumns({ selection, count, sort, onSort }: ColumnProps) {
  const size = selection.items.length;
  return (
    <div className="atlas-heading">
      <label className="atlas-check">
        <Checkbox
          aria-label="Select all items"
          checked={size > 0 && size === count}
          indeterminate={size > 0 && size < count}
          disabled={!count}
          onChange={() => (size === count ? selection.select([]) : selection.all())}
        />
      </label>
      <div className="atlas-columns">
        {(['Name', 'Modified', 'Size'] as const).map((column) => {
          const active = sort.column === column;
          const direction = active && sort.direction === 'ascending' ? 'descending' : 'ascending';
          const current = active ? 'Sorted ' + sort.direction + '. ' : '';
          return (
            <button
              key={column}
              type="button"
              data-active={active}
              aria-description={current + 'Sort ' + direction}
              onClick={() => onSort({ column, direction })}
            >
              {column}
              {glyph(
                !active
                  ? 'M6 8l4-4 4 4 M6 12l4 4 4-4'
                  : sort.direction === 'ascending'
                    ? 'M5 12l5-5 5 5'
                    : 'M5 8l5 5 5-5',
              )}
            </button>
          );
        })}
      </div>
      {size > 0 && (
        <Button
          aria-label="Clear selection"
          title="Clear selection"
          onClick={(event) => {
            event.currentTarget.closest('.atlas-heading')?.querySelector('input')?.focus();
            selection.select([]);
          }}
        >
          {glyph('M5 5l10 10M5 15 15 5')}
        </Button>
      )}
    </div>
  );
}

type RowProps = {
  item: Entry;
  entries: Entry[];
  selection: Selection;
  query: string;
  filtered: boolean;
  inspect: (item: Entry) => void;
  navigate: (folder: string, selection?: string[]) => void;
  edit: (change: Edit) => void;
  trash: (items: Entry[]) => void;
  restore: (items: Entry[], choose?: boolean) => void;
};

function rowKeys(event: KeyboardEvent<HTMLButtonElement | HTMLInputElement>, props: RowProps) {
  const { item, selection, edit } = props;
  if (event.altKey) return;
  const multiple = event.ctrlKey || event.metaKey;
  const checkbox = event.currentTarget instanceof HTMLInputElement;
  if (!item.original && event.key === 'F2' && !multiple && !event.shiftKey) {
    event.preventDefault();
    if (!selection.items.includes(item)) selection.select([item.id]);
    edit(renameSelection(selection.items.includes(item) ? selection.items : [item]));
    return;
  }
  if (event.key === ' ' && (!checkbox || event.shiftKey || multiple)) {
    event.preventDefault();
    if (event.repeat) return;
    if (event.shiftKey) selection.range(item.id, multiple);
    else selection.toggle(item.id);
    return;
  }
  const rows = Array.from(
    event.currentTarget
      .closest('ul')!
      .querySelectorAll<HTMLButtonElement | HTMLInputElement>(
        checkbox ? '.atlas-check input' : '.atlas-entry',
      ),
  );
  const index = rows.indexOf(event.currentTarget);
  const target: Record<string, number> = {
    ArrowDown: index + 1,
    ArrowUp: index - 1,
    Home: 0,
    End: rows.length - 1,
  };
  if (Object.hasOwn(target, event.key)) {
    event.preventDefault();
    const next = rows[target[event.key]];
    if (!next) return;
    next.focus();
    if (event.shiftKey) selection.range(next.value, multiple, item.id);
    else if (!multiple && !checkbox) selection.select([next.value]);
  }
}

export function ArchiveRow(props: RowProps) {
  const { item, entries, selection, query, filtered, inspect, navigate, edit } = props;
  const folder = !item.original && item.bytes === undefined;
  const selected = selection.items.includes(item);
  const moving = selected ? selection.items : [item];
  const location = item.original?.location ?? (filtered ? locationOf(entries, item.parent) : '');
  const label = item.name + (location ? ' in ' + location : '');
  const start = selection.items.find((entry) => entry.id === selection.anchor);
  return (
    <li data-selected={selected}>
      <label className="atlas-check">
        <Checkbox
          aria-label={'Select ' + label}
          checked={selected}
          value={item.id}
          onKeyDown={(event) => rowKeys(event, props)}
          onChange={(event) => {
            const click = event.nativeEvent;
            if (click instanceof MouseEvent && click.shiftKey)
              selection.range(item.id, click.ctrlKey || click.metaKey);
            else selection.toggle(item.id);
          }}
        />
      </label>
      <ContextMenu
        label={'Actions for ' + label}
        items={[
          { value: 'details', label: 'Details' },
          ...(filtered && !item.original ? [{ value: 'reveal', label: 'Show in folder' }] : []),
          ...(start && start !== item
            ? [{ value: 'range', label: 'Select from “' + start.name + '” to here' }]
            : []),
          ...(item.original
            ? [
                {
                  value: 'restore',
                  label: moving.length > 1 ? 'Restore ' + moving.length + ' items' : 'Restore',
                },
                { value: 'destination', label: 'Restore to…' },
              ]
            : [
                {
                  value: 'rename',
                  label: moving.length > 1 ? 'Rename ' + moving.length + ' items…' : 'Rename',
                },
                {
                  value: 'move',
                  label: moving.length > 1 ? 'Move ' + moving.length + ' items to…' : 'Move to…',
                },
                {
                  value: 'trash',
                  label:
                    moving.length > 1
                      ? 'Move ' + moving.length + ' items to Trash'
                      : 'Move to Trash',
                },
              ]),
        ]}
        onAction={(action) => {
          if (action === 'details') inspect(item);
          if (action === 'reveal') navigate(item.parent, [item.id]);
          if (action === 'range') selection.range(item.id);
          if (action === 'rename') {
            if (!selected) selection.select([item.id]);
            edit(renameSelection(moving));
          }
          if (action === 'trash') props.trash(moving);
          if (action === 'restore' || action === 'destination')
            props.restore(moving, action === 'destination');
          if (action === 'move') {
            if (!selected) selection.select([item.id]);
            edit({ operation: action, items: moving });
          }
        }}
      >
        <button
          className="atlas-entry"
          value={item.id}
          type="button"
          aria-description={
            (selected ? 'Selected. ' : '') + (folder ? 'Open folder' : 'View details')
          }
          onKeyDown={(event) => rowKeys(event, props)}
          onClick={(event) => {
            const multiple = event.ctrlKey || event.metaKey;
            if (event.shiftKey) selection.range(item.id, multiple);
            else if (multiple) selection.toggle(item.id);
            else if (folder) navigate(item.id);
            else inspect(item);
          }}
        >
          <span>
            {entryIcon(item)}
            <span>
              <bdi>
                <Highlight query={query}>{item.name}</Highlight>
              </bdi>
              {location && (
                <small>
                  {item.original && 'From '}
                  {location}
                </small>
              )}
            </span>
          </span>
          <time dateTime={item.modified}>
            <bdi dir="ltr">{dateLabel(item)}</bdi>
          </time>
          <span>{extent(entries, item)}</span>
        </button>
      </ContextMenu>
    </li>
  );
}
