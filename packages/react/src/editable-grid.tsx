import { forwardRef, useId, useRef, useState, type KeyboardEvent } from 'react';
import { classes, type ControlProps } from './control.js';
import { DataTable } from './data-table.js';
import { IconButton } from './icon-button.js';
import { TextField } from './text-field.js';

type Value<T> = {
  value: T;
  display?: string;
  validate?: (value: T, draft: string) => string | undefined;
  onCommit?: (value: T) => void;
};

export type EditableGridCell =
  (Value<string> & { type?: 'text' }) | (Value<number> & { type: 'number' });
export type EditableGridRow = { id: string; cells: Record<string, EditableGridCell> };

const defaults = {
  navigate: 'Select a cell to edit or use the arrow keys and Enter.',
  edit: 'Enter to apply, Esc to cancel.',
  apply: 'Apply change',
  cancel: 'Cancel edit',
  number: 'Enter a number using a decimal point or comma.',
};

export type EditableGridProps = Omit<ControlProps<'div'>, 'children'> & {
  caption: string;
  columns: readonly { id: string; label: string; numeric?: boolean }[];
  rows: readonly EditableGridRow[];
  labels?: Partial<typeof defaults>;
};

function change(cell: EditableGridCell, draft: string, message: string) {
  if (cell.type === 'number') {
    const decimal = draft.trim().replace(',', '.');
    const value = Number(decimal);
    if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(decimal) || !Number.isFinite(value)) {
      return message;
    }
    const error = cell.validate?.(value, draft);
    if (!error && value !== cell.value) cell.onCommit?.(value);
    return error;
  }
  const error = cell.validate?.(draft, draft);
  if (!error && draft !== cell.value) cell.onCommit?.(draft);
  return error;
}

function destination(
  event: KeyboardEvent,
  row: number,
  col: number,
  height: number,
  width: number,
) {
  const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
  const edge = event.ctrlKey || event.metaKey;
  switch (event.key) {
    case 'ArrowLeft':
      return [row, col + (rtl ? 1 : -1)];
    case 'ArrowRight':
      return [row, col + (rtl ? -1 : 1)];
    case 'ArrowUp':
      return [row - 1, col];
    case 'ArrowDown':
      return [row + 1, col];
    case 'Home':
      return [edge ? 0 : row, 0];
    case 'End':
      return [edge ? height - 1 : row, width - 1];
  }
}

export const EditableGrid = forwardRef<HTMLDivElement, EditableGridProps>(function EditableGrid(
  { caption, columns, rows, labels, className, ...props },
  ref,
) {
  const text = { ...defaults, ...labels };
  const hint = useId();
  const replace = useRef(false);
  const body = useRef<HTMLTableSectionElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [active, setActive] = useState<{ row: string; column: string }>();
  const [draft, setDraft] = useState<string>();
  const [error, setError] = useState<string>();
  const y = rows.findIndex((row) => row.id === active?.row);
  const x = columns.findIndex((column) => column.id === active?.column);
  const editing = draft !== undefined && y >= 0 && x >= 0;
  const row = Math.max(y, 0);
  const col = Math.max(x, 0);
  const current = rows[row]?.cells[columns[col]?.id];

  function move(r = row, c = col) {
    const target = body.current?.rows[r]?.cells[c];
    if (!target) return;
    setActive({ row: rows[r].id, column: columns[c].id });
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  function finish(cancel = false) {
    const problem = !cancel && editing && change(current, draft, text.number);
    if (problem) {
      setError(problem);
      input.current?.focus();
      return false;
    }
    setDraft(undefined);
    setError(undefined);
    move();
    return true;
  }

  function open(r: number, c: number, first?: string) {
    if (editing && !finish()) return;
    move(r, c);
    const cell = rows[r].cells[columns[c].id];
    replace.current = first === undefined;
    if (cell.onCommit) setDraft(first ?? String(cell.value));
  }

  function navigate(event: KeyboardEvent<HTMLTableCellElement>) {
    if (event.nativeEvent.isComposing || event.altKey) return;
    if (editing) {
      if (!['Enter', 'Escape', 'F2', 'Tab'].includes(event.key)) return;
      event.stopPropagation();
      if (event.key === 'Tab' && error) return;
      event.preventDefault();
      if (!finish(event.key === 'Escape')) return;
      const step = event.shiftKey ? -1 : 1;
      if (event.key === 'Enter') move(row + step);
      if (event.key === 'Tab') {
        const index = row * columns.length + col + step;
        move(Math.floor(index / columns.length), index % columns.length);
      }
      return;
    }
    const next = destination(event, row, col, rows.length, columns.length);
    if (next) {
      event.preventDefault();
      move(next[0], next[1]);
    } else if (current.onCommit && !event.ctrlKey && !event.metaKey) {
      const typed = event.key.length === 1;
      if (!typed && event.key !== 'Enter' && event.key !== 'F2') return;
      event.preventDefault();
      open(row, col, typed ? event.key : undefined);
    }
  }

  function renderCell(r: number, c: number) {
    const column = columns[c];
    const cell = rows[r].cells[column.id];
    const selected = row === r && col === c;
    const editor = selected && editing;
    const Cell = c === 0 ? 'th' : 'td';
    const name = rows[r].cells[columns[0].id];
    return (
      <Cell
        key={column.id}
        scope={c === 0 ? 'row' : undefined}
        data-numeric={column.numeric || undefined}
        aria-readonly={!cell.onCommit}
        tabIndex={selected && !editing ? 0 : -1}
        onKeyDown={navigate}
        onClick={() => {
          if (!editor) open(r, c);
        }}
      >
        <span aria-hidden={editor || undefined}>{cell.display ?? cell.value}</span>
        {editor && (
          <TextField
            ref={input}
            autoFocus
            inputMode={cell.type === 'number' ? 'decimal' : 'text'}
            aria-label={column.label + ', ' + (name.display ?? name.value)}
            aria-invalid={!!error}
            aria-describedby={hint}
            onFocus={(event) => {
              if (replace.current) event.currentTarget.select();
              replace.current = false;
            }}
            value={draft}
            onChange={(event) => {
              setDraft(event.currentTarget.value);
              setError(undefined);
            }}
          />
        )}
      </Cell>
    );
  }

  return (
    <div {...props} className={classes('s2g-editable-grid', className)} ref={ref}>
      <DataTable caption={caption} role="grid" stickyRowHeaders aria-describedby={hint}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.id} scope="col" data-numeric={column.numeric || undefined}>
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody ref={body}>
          {rows.map((item, r) => (
            <tr key={item.id}>{columns.map((_, c) => renderCell(r, c))}</tr>
          ))}
        </tbody>
      </DataTable>
      <div>
        <span id={hint} role={error ? 'alert' : 'status'}>
          {error || (editing ? text.edit : text.navigate)}
        </span>
        {editing && (
          <>
            <IconButton label={text.cancel} title={text.cancel} onClick={() => finish(true)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </IconButton>
            <IconButton
              variant="primary"
              label={text.apply}
              title={text.apply}
              onClick={() => finish()}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="m4 12 5 5L20 6" />
              </svg>
            </IconButton>
          </>
        )}
      </div>
    </div>
  );
});
