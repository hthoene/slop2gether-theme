'use client';

import { forwardRef, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Button } from './button.js';
import { clipboardTexts, prepare, useGridClipboard, type Point } from './grid-clipboard.js';
import { classes, type ControlProps } from './control.js';
import { DataTable } from './data-table.js';
import { IconButton } from './icon-button.js';
import { TextField } from './text-field.js';
import { useTexts } from './language.js';

type Value<T> = {
  value: T;
  display?: string;
  validate?: (value: T, draft: string) => string | undefined;
  onCommit?: (value: T) => void;
};

export type EditableGridCell =
  (Value<string> & { type?: 'text' }) | (Value<number> & { type: 'number' });
export type EditableGridRow = { id: string; cells: Record<string, EditableGridCell> };

export const editableGridTexts = {
  ...clipboardTexts,
  navigate: 'Tap again or press Enter to edit. Drag or use Shift + arrows to select.',
  extend: 'Extend',
  corner: 'Choose the opposite corner.',
  selected: 'Selected',
  selection: (label: string, size: string) => `${label} ${size}`,
  edit: 'Enter to apply, Esc to cancel.',
  apply: 'Apply change',
  cancel: 'Cancel edit',
};

export type EditableGridSelectionColumn = {
  id: string;
  label: string;
  values: readonly (string | number)[];
};

export type EditableGridProps = Omit<ControlProps<'div'>, 'children'> & {
  caption: string;
  columns: readonly { id: string; label: string; numeric?: boolean }[];
  rows: readonly EditableGridRow[];
  onFillDown?: () => void;
  onUndoFill?: () => void;
  renderSelection?: (columns: readonly EditableGridSelectionColumn[]) => ReactNode;
  labels?: Partial<typeof editableGridTexts>;
};

type Address = { row: string; column: string };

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
  { caption, columns, rows, labels, renderSelection, onFillDown, onUndoFill, className, ...props },
  ref,
) {
  const text = useTexts('EditableGrid', editableGridTexts, labels);
  const hint = useId();
  const replace = useRef(false);
  const body = useRef<HTMLTableSectionElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [active, setActive] = useState<Address>();
  const [anchor, setAnchor] = useState<Address>();
  const [extending, setExtending] = useState(false);
  const drag = useRef<Point | null>(null);
  const dragged = useRef(false);
  const [draft, setDraft] = useState<string>();
  const [error, setError] = useState<string>();
  const y = rows.findIndex((row) => row.id === active?.row);
  const x = columns.findIndex((column) => column.id === active?.column);
  const editing = draft !== undefined && y >= 0 && x >= 0;
  const row = Math.max(y, 0);
  const col = Math.max(x, 0);
  const current = rows[row]?.cells[columns[col]?.id];

  const ay = rows.findIndex((item) => item.id === anchor?.row);
  const ax = columns.findIndex((item) => item.id === anchor?.column);
  const origin = ay >= 0 && ax >= 0 ? { row: ay, col: ax } : { row, col };
  const start = { row: Math.min(row, origin.row), col: Math.min(col, origin.col) };
  const end = { row: Math.max(row, origin.row), col: Math.max(col, origin.col) };
  const multiple = start.row !== end.row || start.col !== end.col;
  const clipboard = useGridClipboard({ rows, columns }, { start, end }, text, (first, last) =>
    move(last.row, last.col, first),
  );
  const { feedback } = clipboard;

  function move(r = row, c = col, from?: Point) {
    const target = body.current?.rows[r]?.cells[c];
    if (!target) return;
    clipboard.clear();
    setExtending(false);
    setAnchor(from && { row: rows[from.row].id, column: columns[from.col].id });
    setActive({ row: rows[r].id, column: columns[c].id });
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  function finish(cancel = false) {
    const result = !cancel && editing && prepare(current, draft, text);
    if (typeof result === 'string') {
      setError(result);
      input.current?.focus();
      return false;
    }
    if (result) result();
    setDraft(undefined);
    setError(undefined);
    move();
    return true;
  }

  function open(first?: string) {
    move();
    replace.current = first === undefined;
    if (current.onCommit) setDraft(first ?? String(current.value));
  }

  const canFill = start.row < end.row;
  function fillDown() {
    move(row, col, origin);
    clipboard.fillDown(onFillDown);
  }

  function undoFill() {
    if (!onUndoFill) return;
    move(row, col, origin);
    clipboard.undoFill(onUndoFill);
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
    if ((event.ctrlKey || event.metaKey) && !event.shiftKey) {
      const key = event.key.toLowerCase();
      if ((key === 'd' && canFill) || (key === 'z' && onUndoFill)) {
        event.preventDefault();
        event.stopPropagation();
        if (!event.repeat) {
          if (key === 'd') fillDown();
          else undoFill();
        }
        return;
      }
    }
    const next = destination(event, row, col, rows.length, columns.length);
    if (next) {
      event.preventDefault();
      move(next[0], next[1], event.shiftKey || extending ? origin : undefined);
    } else if (event.key === 'Escape' && (multiple || extending || feedback)) {
      event.stopPropagation();
      move();
    } else if (current.onCommit && !event.ctrlKey && !event.metaKey) {
      const typed = event.key.length === 1;
      if (!typed && event.key !== 'Enter' && event.key !== 'F2') return;
      event.preventDefault();
      open(typed ? event.key : undefined);
    }
  }

  function renderCell(r: number, c: number) {
    const column = columns[c];
    const cell = rows[r].cells[column.id];
    const selected = row === r && col === c;
    const editor = selected && editing;
    const inside = r >= start.row && r <= end.row && c >= start.col && c <= end.col;
    const invalid = feedback?.invalid?.has(r + ',' + c);
    const Cell = c === 0 ? 'th' : 'td';
    const name = rows[r].cells[columns[0].id];
    return (
      <Cell
        key={column.id}
        scope={c === 0 ? 'row' : undefined}
        data-numeric={column.numeric || undefined}
        aria-readonly={!cell.onCommit}
        aria-selected={inside && !editing}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? hint : undefined}
        data-current={selected && !editing && active ? '' : undefined}
        tabIndex={selected && !editing ? 0 : -1}
        onKeyDown={navigate}
        onPointerDown={(event) => {
          dragged.current = false;
          if (editing || event.pointerType === 'touch' || event.button !== 0) return;
          drag.current = event.shiftKey || extending ? origin : { row: r, col: c };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (!drag.current || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
          const target = document.elementFromPoint(event.clientX, event.clientY)?.closest('td, th');
          if (!(target instanceof HTMLTableCellElement) || !body.current?.contains(target)) return;
          const y = target.closest('tr')!.sectionRowIndex;
          const x = target.cellIndex;
          if (!dragged.current && y === r && x === c) return;
          if (!dragged.current || y !== row || x !== col) move(y, x, drag.current);
          dragged.current = true;
        }}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
        onClick={(event) => {
          if (editor || (event.detail && dragged.current)) return;
          if (editing && !finish()) return;
          if (event.shiftKey || extending) move(r, c, origin);
          else if (selected && active && !multiple) open();
          else move(r, c);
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

  const size = `${end.row - start.row + 1} × ${end.col - start.col + 1}`;
  const selection = multiple ? text.selection(text.selected, size) : text.navigate;
  const status = extending ? text.corner : (feedback?.message ?? selection);
  return (
    <div {...props} className={classes('s2g-editable-grid', className)} ref={ref}>
      <DataTable
        caption={caption}
        role="grid"
        aria-multiselectable="true"
        stickyRowHeaders
        aria-describedby={hint}
      >
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.id} scope="col" data-numeric={column.numeric || undefined}>
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody
          ref={body}
          onCopy={editing ? undefined : clipboard.onCopy}
          onPaste={editing ? undefined : clipboard.onPaste}
        >
          {rows.map((item, r) => (
            <tr key={item.id}>{columns.map((_, c) => renderCell(r, c))}</tr>
          ))}
        </tbody>
      </DataTable>
      <div>
        <span id={hint} role={error || feedback?.failed ? 'alert' : 'status'}>
          {error || (editing ? text.edit : status)}
        </span>
        {editing ? (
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
        ) : (
          current && (
            <div>
              <Button
                aria-pressed={extending}
                variant={extending ? 'primary' : 'secondary'}
                onClick={() => {
                  clipboard.clear();
                  setExtending(!extending);
                  body.current?.rows[row].cells[col].focus({ preventScroll: true });
                }}
              >
                {text.extend}
              </Button>
              <Button onClick={() => clipboard.transfer('copy')}>{text.copy}</Button>
              <Button onClick={() => clipboard.transfer('paste')}>{text.paste}</Button>
              <Button disabled={!canFill} aria-keyshortcuts="Control+D Meta+D" onClick={fillDown}>
                {text.fillDown}
              </Button>
              {(onFillDown || onUndoFill) && (
                <Button
                  disabled={!onUndoFill}
                  aria-keyshortcuts="Control+Z Meta+Z"
                  onClick={undoFill}
                >
                  {text.undoFill}
                </Button>
              )}
            </div>
          )
        )}
      </div>
      {!editing &&
        current &&
        renderSelection?.(
          columns.slice(start.col, end.col + 1).map(({ id, label }) => ({
            id,
            label,
            values: rows.slice(start.row, end.row + 1).map(({ cells }) => cells[id].value),
          })),
        )}
    </div>
  );
});
