import { useLayoutEffect, useRef, useState } from 'react';
import { Button, EditableGrid, Stack, Tabs } from '@slop2gether/react';
import {
  cart,
  columns,
  materialCost,
  materialRows,
  money,
  type Material,
  type UpdateMaterials,
} from './workshop-materials';

const projects = [
  { title: 'Rolling cart', lines: cart },
  {
    title: 'Workbenches',
    lines: [
      { id: 'tops', name: 'Beech top, 1.8 m', qty: 2, cents: 16500 },
      { id: 'legs', name: 'Steel trestle', qty: 4, cents: 4250 },
      { id: 'vise', name: 'Bench vise, 6 in', qty: 2, cents: 6875 },
      { id: 'screws', name: 'Lag screw, M10', qty: 24, cents: 80 },
    ],
  },
  {
    title: 'Tool wall',
    lines: [
      { id: 'board', name: 'Plywood pegboard', qty: 3, cents: 3250 },
      { id: 'strip', name: 'Spacer strip, 2 m', qty: 6, cents: 420 },
      { id: 'hooks', name: 'Steel hook, 50 mm', qty: 18, cents: 145 },
      { id: 'bins', name: 'Parts bin', qty: 8, cents: 575 },
      { id: 'anchors', name: 'Wall anchor', qty: 12, cents: 55 },
    ],
  },
];

type SheetProps = (typeof projects)[number] & { update: UpdateMaterials };

function MaterialSheet({ title, lines, update }: SheetProps) {
  const grid = useRef<HTMLDivElement>(null);
  const addButton = useRef<HTMLButtonElement>(null);
  const sequence = useRef(0);
  const focusRow = useRef<number | null>(null);
  const [removed, setRemoved] = useState<{ index: number; rows: Material[] }>();

  useLayoutEffect(() => {
    const index = focusRow.current;
    if (index === null) return;
    focusRow.current = null;
    const cell = grid.current?.querySelector('tbody')?.rows[index]?.cells[0];
    if (cell) cell.click();
    else addButton.current?.focus();
  }, [lines]);

  function add() {
    const line = { id: String(++sequence.current), name: 'New material', qty: 1, cents: 0 };
    focusRow.current = lines.length;
    update((previous) => [...previous, line]);
  }

  function remove() {
    const selected = grid.current?.querySelectorAll<HTMLTableRowElement>(
      'tbody tr:has([aria-selected="true"])',
    );
    if (!selected?.length) return;
    const index = selected[0].sectionRowIndex;
    const next = lines.slice();
    setRemoved({ index, rows: next.splice(index, selected.length) });
    focusRow.current = Math.min(index, next.length - 1);
    update(() => next);
  }

  function undo() {
    if (!removed) return;
    const next = lines.slice();
    next.splice(removed.index, 0, ...removed.rows);
    focusRow.current = removed.index;
    setRemoved(undefined);
    update(() => next);
  }

  return (
    <Stack gap="small">
      <div className="workshop-actions">
        <Stack direction="row" gap="small">
          <Button ref={addButton} variant="primary" onClick={add}>
            Add row
          </Button>
          <Button disabled={!lines.length} onClick={remove} aria-label="Remove rows in selection">
            Remove rows
          </Button>
          {removed && <Button onClick={undo}>Undo removal</Button>}
        </Stack>
        <span>Apply or cancel the edit before changing rows.</span>
      </div>
      {lines.length ? (
        <EditableGrid
          key={removed?.rows[0].id}
          ref={grid}
          caption={title + ' · Materials'}
          columns={columns}
          rows={materialRows(lines, update)}
        />
      ) : (
        <span role="status">No materials for {title}. Add a row to start.</span>
      )}
    </Stack>
  );
}

export function WorkshopWorkbook() {
  const [sheets, setSheets] = useState(projects);
  const costs = sheets.map(({ lines }) => materialCost(lines));
  const items = sheets.map(({ title, lines }, index) => {
    const update: UpdateMaterials = (change) => {
      setSheets((previous) =>
        previous.map((sheet, i) =>
          i === index ? { ...sheet, lines: change(sheet.lines) } : sheet,
        ),
      );
    };
    return {
      value: title,
      label: title,
      count: money(costs[index]),
      panel: <MaterialSheet title={title} lines={lines} update={update} />,
    };
  });

  return (
    <div className="workshop-book">
      <style>{workbookStyles}</style>
      <div>
        <strong>Alder Street workshop</strong>
        <Tabs label="Project costs in USD" orientation="vertical" items={items} />
        <div role="status">
          Total (USD)
          <span>{money(costs.reduce((sum, cost) => sum + cost, 0))}</span>
        </div>
      </div>
    </div>
  );
}

const workbookStyles = `
.workshop-book {
  container: workbook / inline-size;
  min-inline-size: 0;
  overflow-wrap: anywhere;
  font-variant-numeric: tabular-nums;

  & > div {
    display: grid;
    grid-template-columns: minmax(0, 17rem) minmax(0, 1fr);
    grid-template-rows: auto auto 1fr;
    gap: var(--s2g-space-2) var(--s2g-space-5);
  }
  & > div > :is(strong, [role="status"]) {
    display: flex;
    align-items: center;
    align-self: start;
    justify-content: space-between;
    min-block-size: var(--s2g-control-height);
    padding-inline: var(--s2g-space-3);
    gap: var(--s2g-space-2);
  }
  & > div > [role="status"] {
    font-weight: var(--s2g-weight-semibold);
    grid-area: 3 / 1;
    border-block-start: var(--s2g-border-width) solid var(--s2g-border);
    padding-block-start: var(--s2g-space-2);
  }
  & .s2g-tabs:has(> [role="tablist"][aria-orientation="vertical"]) {
    display: contents;
    & > [role="tablist"] {
      grid-area: 2 / 1;
      padding: 0;
      border: none;
      gap: var(--s2g-space-1);
      & > [role="tab"] {
        padding-inline: var(--s2g-space-3);
        & > span { font-size: inherit; }
        &[aria-selected="true"] {
          background: var(--s2g-accent-soft);
          &::after { display: none; }
        }
      }
    }
    & > [role="tabpanel"] { grid-area: 1 / 2 / 4; }
  }
  & .workshop-actions {
    display: grid;
    align-items: center;
    & > * { grid-area: 1 / 1; }
    & > span {
      visibility: hidden;
      color: var(--s2g-text-secondary);
      font-size: var(--s2g-font-size-sm);
    }
    &:has(+ .s2g-editable-grid input) {
      & > div { visibility: hidden; }
      & > span { visibility: visible; }
    }
  }
  & .s2g-table-scroll {
    max-block-size: clamp(14rem, 48svh, 24rem);
    scroll-padding-block-start: 3rem;
    & thead {
      position: sticky;
      inset-block-start: 0;
      z-index: 3;
    }
  }
  @container workbook (width < 49rem) {
    & > div { grid-template-columns: minmax(0, 1fr); }
    & .s2g-tabs:has(> [role="tablist"][aria-orientation="vertical"]) > [role="tabpanel"] {
      grid-area: 4 / 1;
      margin-block-start: var(--s2g-space-2);
    }
  }
}
`;
