import { useLayoutEffect, useRef, useState, type ClipboardEvent } from 'react';
import type { EditableGridCell, EditableGridProps } from './editable-grid.js';

export const clipboardLabels = {
  copy: 'Copy',
  paste: 'Paste',
  fillDown: 'Fill down',
  filled: 'Filled down.',
  fillRejected: 'Nothing filled.',
  undoFill: 'Undo fill',
  undone: 'Fill undone.',
  copied: 'Copied.',
  pasted: 'Pasted.',
  rejected: 'Nothing pasted.',
  readOnly: 'Read-only.',
  outside: 'The block extends beyond the table.',
  shape: 'Paste a rectangle of tab-separated values.',
  denied: 'Clipboard unavailable. Select a cell and use the keyboard shortcut.',
  number: 'Enter a number using a decimal point or comma.',
};

type Labels = typeof clipboardLabels;
type Grid = Pick<EditableGridProps, 'rows' | 'columns'>;
export type Point = { row: number; col: number };
type Range = { start: Point; end: Point };
type Feedback = { message: string; failed?: boolean; invalid?: Set<string> };

export function prepare(cell: EditableGridCell, source: string | number, text: Labels) {
  const draft = String(source);
  if (!cell.onCommit) return text.readOnly;
  if (cell.type === 'number') {
    const decimal = draft.trim().replace(',', '.');
    const value = Number(decimal);
    if (
      (typeof source !== 'number' && !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(decimal)) ||
      !Number.isFinite(value)
    ) {
      return text.number;
    }
    const error = cell.validate?.(value, draft);
    if (error) return error;
    if (value !== cell.value) return () => cell.onCommit?.(value);
  } else {
    const error = cell.validate?.(draft, draft);
    if (error) return error;
    if (draft !== cell.value) return () => cell.onCommit?.(draft);
  }
}

function serialize({ rows, columns }: Grid, { start, end }: Range) {
  const fields = columns.slice(start.col, end.col + 1);
  return rows
    .slice(start.row, end.row + 1)
    .map(({ cells }) =>
      fields
        .map(({ id }) => {
          const value = String(cells[id].value);
          return /[\t\r\n"]/.test(value) ? '"' + value.replaceAll('"', '""') + '"' : value;
        })
        .join('\t'),
    )
    .join('\n');
}

function parse(source: string) {
  const records: string[][] = [];
  let fields: string[] = [];
  const input = source.replace(/\r\n?/g, '\n').replace(/\n$/, '');
  const field = /(?:"((?:[^"]|"")*)"|([^\t\n]*))(\t|\n|$)/gy;
  for (;;) {
    const match = field.exec(input);
    if (!match) return;
    fields.push(match[1]?.replaceAll('""', '"') ?? match[2]);
    if (match[3] !== '\t') {
      if (records.length && fields.length !== records[0].length) return;
      records.push(fields);
      fields = [];
    }
    if (!match[3]) return records;
  }
}

function paste(
  grid: Grid,
  start: Point,
  source: string,
  text: Labels,
  select: (start: Point, end: Point) => void,
): Feedback {
  const block = source && parse(source);
  if (!block) return { message: text.shape, failed: true };
  const end = { row: start.row + block.length - 1, col: start.col + block[0].length - 1 };
  return applyBlock(
    grid,
    { start, end },
    text,
    (r, c) => block[r - start.row][c - start.col],
    () => select(start, end),
  );
}

function applyBlock(
  { rows, columns }: Grid,
  { start, end }: Range,
  text: Labels,
  valueAt: (r: number, c: number) => string | number,
  onSuccess: (changed: boolean) => void,
): Feedback {
  const issues: string[] = [];
  if (end.row >= rows.length || end.col >= columns.length) issues.push(text.outside);
  const invalid = new Set<string>();
  const commits: (() => void)[] = [];
  for (let r = start.row; r <= end.row && r < rows.length; r++) {
    const cells = rows[r].cells;
    const name = cells[columns[0].id];
    for (let c = start.col; c <= end.col && c < columns.length; c++) {
      const column = columns[c];
      const result = prepare(cells[column.id], valueAt(r, c), text);
      if (typeof result === 'string') {
        invalid.add(r + ',' + c);
        issues.push(`${name.display ?? name.value} · ${column.label} — ${result}`);
      } else if (result) commits.push(result);
    }
  }
  if (issues.length) {
    return { failed: true, invalid, message: [text.rejected, ...issues].join('\n') };
  }
  for (const commit of commits) commit();
  onSuccess(commits.length > 0);
  return { message: text.pasted };
}

export function useGridClipboard(
  grid: Grid,
  range: Range,
  text: Labels,
  select: (start: Point, end: Point) => void,
) {
  const [feedback, setFeedback] = useState<Feedback>();
  const pending = useRef(0);
  // A permission prompt can outlive the selection or the data it targeted.
  useLayoutEffect(
    () => () => {
      pending.current++;
    },
    [grid.rows, grid.columns],
  );

  function clear() {
    pending.current++;
    setFeedback(undefined);
  }

  function fillDown(onFillDown?: () => void) {
    const { start, end } = range;
    if (start.row === end.row) return;
    pending.current++;
    const source = grid.rows[start.row].cells;
    setFeedback(
      applyBlock(
        grid,
        { start: { ...start, row: start.row + 1 }, end },
        { ...text, pasted: text.filled, rejected: text.fillRejected },
        (_, col) => source[grid.columns[col].id].value,
        (changed) => {
          if (changed) onFillDown?.();
        },
      ),
    );
  }

  function undoFill(undo: () => void) {
    pending.current++;
    undo();
    setFeedback({ message: text.undone });
  }

  async function transfer(action: 'copy' | 'paste') {
    const request = ++pending.current;
    let source: string | undefined;
    try {
      if (action === 'copy') await navigator.clipboard.writeText(serialize(grid, range));
      else source = await navigator.clipboard.readText();
    } catch {
      if (pending.current === request) setFeedback({ failed: true, message: text.denied });
      return;
    }
    if (pending.current !== request) return;
    setFeedback(
      source === undefined
        ? { message: text.copied }
        : paste(grid, range.start, source, text, select),
    );
  }

  function onCopy(event: ClipboardEvent) {
    event.preventDefault();
    pending.current++;
    event.clipboardData.setData('text/plain', serialize(grid, range));
    setFeedback({ message: text.copied });
  }

  function onPaste(event: ClipboardEvent) {
    event.preventDefault();
    pending.current++;
    const source = event.clipboardData.getData('text/plain');
    setFeedback(paste(grid, range.start, source, text, select));
  }

  return { feedback, clear, fillDown, undoFill, transfer, onCopy, onPaste };
}
