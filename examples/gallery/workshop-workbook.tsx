import { useLayoutEffect, useRef, useState, type Ref } from 'react';
import {
  ActionMenu,
  Button,
  EditableGrid,
  FormField,
  SelectionSummary,
  Stack,
  Tabs,
  TextField,
} from '@slop2gether/react';
import { WorkshopImport } from './workshop-import';
import {
  availableTitle,
  columns,
  materialCost,
  materialRows,
  materialSelection,
  money,
  projects,
  titleTaken,
  type Material,
  type Project,
  type UpdateMaterials,
} from './workshop-materials';

type SheetProps = Project & { update: UpdateMaterials; nextId: () => string };

function MaterialSheet({ title, lines, update: setLines, nextId }: SheetProps) {
  const grid = useRef<HTMLDivElement>(null);
  const addButton = useRef<HTMLButtonElement>(null);
  const [importing, setImporting] = useState(false);
  const importButton = useRef<HTMLButtonElement>(null);
  const focusRow = useRef<number | null>(null);
  const [removed, setRemoved] = useState<{ index: number; rows: Material[] }>();

  const [beforeFill, setBeforeFill] = useState<Material[]>();

  const update: UpdateMaterials = (change) => {
    setBeforeFill(undefined);
    setLines(change);
  };

  useLayoutEffect(() => {
    const index = focusRow.current;
    if (index === null) return;
    focusRow.current = null;
    const cell = grid.current?.querySelector('tbody')?.rows[index]?.cells[0];
    if (cell) cell.click();
    else addButton.current?.focus();
  }, [lines]);

  function add() {
    const line = { id: nextId(), name: 'New material', qty: 1, cents: 0 };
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

  if (importing) {
    return (
      <WorkshopImport
        title={title}
        onClose={() => {
          setImporting(false);
          requestAnimationFrame(() => importButton.current?.focus());
        }}
        onAppend={(materials) => {
          const added = materials.map((material) => ({ ...material, id: nextId() }));
          focusRow.current = lines.length;
          update((previous) => [...previous, ...added]);
          setImporting(false);
        }}
      />
    );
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
          <Button ref={importButton} onClick={() => setImporting(true)}>
            Import CSV
          </Button>
          {removed && <Button onClick={undo}>Undo removal</Button>}
        </Stack>
        <span>Apply or cancel the edit before changing rows or removing the sheet.</span>
      </div>
      {lines.length ? (
        <EditableGrid
          key={removed?.rows[0].id}
          ref={grid}
          caption={title + ' · Materials'}
          columns={columns}
          rows={materialRows(lines, update)}
          onFillDown={() => setBeforeFill(lines)}
          onUndoFill={beforeFill && (() => update(() => beforeFill))}
          renderSelection={(selected) => <SelectionSummary columns={materialSelection(selected)} />}
        />
      ) : (
        <span role="status">No materials for {title}. Add a row to start.</span>
      )}
    </Stack>
  );
}

type RenameProps = {
  input: Ref<HTMLInputElement>;
  draft: string;
  taken: boolean;
  onDraft: (value: string) => void;
  onFinish: (title?: string) => void;
};

function RenameSheet({ input, draft, taken, onDraft, onFinish }: RenameProps) {
  const name = draft.trim();
  const error = !name ? 'Enter a sheet name.' : taken ? 'This name is already in use.' : undefined;
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!error) onFinish(name);
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && !event.nativeEvent.isComposing) {
          event.stopPropagation();
          onFinish();
        }
      }}
    >
      <Stack gap="small">
        <FormField label="Sheet name" error={error}>
          <TextField
            ref={input}
            value={draft}
            onChange={(event) => onDraft(event.currentTarget.value)}
          />
        </FormField>
        <Stack direction="row" gap="small">
          <Button type="submit" variant="primary" disabled={!!error}>
            Rename
          </Button>
          <Button onClick={() => onFinish()}>Cancel</Button>
        </Stack>
      </Stack>
    </form>
  );
}

export function WorkshopWorkbook() {
  const [sheets, setSheets] = useState(projects);
  const [selected, setSelected] = useState(projects[0].id);
  const [removed, setRemoved] = useState<{ index: number; sheet: Project }[]>([]);
  const last = removed.at(-1);
  const index = sheets.findIndex((sheet) => sheet.id === selected);
  const current = sheets[index];
  const sequence = useRef(0);
  const nextId = () => String(++sequence.current);
  const tabs = useRef<HTMLDivElement>(null);
  const addButton = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const focus = useRef<'tab' | 'name' | null>(null);

  useLayoutEffect(() => {
    const target = focus.current;
    focus.current = null;
    if (!target) return;
    if (target === 'name') {
      input.current?.focus();
      input.current?.select();
      return;
    }
    const tab = tabs.current?.querySelector<HTMLButtonElement>(
      '[role="tab"][aria-selected="true"]',
    );
    (tab ?? addButton.current)?.focus();
  });

  function select(id: string) {
    focus.current = 'tab';
    setSelected(id);
  }

  function changeSheet(id: string, change: (sheet: Project) => Project) {
    setSheets((previous) => previous.map((sheet) => (sheet.id === id ? change(sheet) : sheet)));
  }

  function insert(sheet: Project, position: number) {
    const next = sheets.slice();
    next.splice(position, 0, { ...sheet, title: availableTitle(sheets, sheet.title) });
    setSheets(next);
    select(sheet.id);
  }

  function sheetAction(action: string) {
    if (action === 'rename') {
      focus.current = 'name';
      changeSheet(selected, (sheet) => ({ ...sheet, draft: sheet.title }));
    } else if (action === 'duplicate') {
      const lines = current.lines.map((line) => ({ ...line, id: nextId() }));
      insert({ id: nextId(), title: current.title + ' copy', lines }, index + 1);
    } else if (action === 'remove') {
      const draft = tabs.current?.querySelector<HTMLInputElement>(
        '[role="tabpanel"]:not([hidden]) tbody input',
      );
      if (draft) return draft.focus();
      setRemoved([...removed, { index, sheet: current }]);
      setSheets(sheets.filter((sheet) => sheet.id !== selected));
      select(sheets[index + 1]?.id ?? sheets[index - 1]?.id ?? '');
    }
  }

  const costs = sheets.map(({ lines }) => materialCost(lines));
  const items = sheets.map((sheet, i) => {
    const update: UpdateMaterials = (change) =>
      changeSheet(sheet.id, (previous) => ({ ...previous, lines: change(previous.lines) }));
    return {
      value: sheet.id,
      label: sheet.title,
      count: money(costs[i]),
      panel: <MaterialSheet {...sheet} update={update} nextId={nextId} />,
    };
  });

  return (
    <div className="workshop-book">
      <style>{workbookStyles}</style>
      <div>
        <strong>Alder Street workshop</strong>
        <Tabs
          ref={tabs}
          label="Project costs in USD"
          orientation="vertical"
          items={items}
          value={selected}
          onValueChange={setSelected}
        />
        {!current && (
          <span className="workshop-empty">
            No sheets. Add a sheet to start a materials budget.
          </span>
        )}
        <div role="status">
          Total (USD)
          <span>{money(costs.reduce((sum, cost) => sum + cost, 0))}</span>
        </div>
        <Stack className="workshop-sheets" gap="small">
          {current?.draft !== undefined ? (
            <RenameSheet
              input={input}
              key={current.id}
              draft={current.draft}
              taken={titleTaken(sheets, current.draft.trim(), selected)}
              onDraft={(draft) => changeSheet(selected, (sheet) => ({ ...sheet, draft }))}
              onFinish={(title) => {
                changeSheet(selected, (sheet) => ({
                  ...sheet,
                  title: title ?? sheet.title,
                  draft: undefined,
                }));
                select(selected);
              }}
            />
          ) : (
            <Stack direction="row" gap="small">
              <Button
                ref={addButton}
                onClick={() =>
                  insert({ id: nextId(), title: 'New project', lines: [] }, sheets.length)
                }
              >
                New sheet
              </Button>
              {current && (
                <ActionMenu
                  label="Sheet actions"
                  onAction={sheetAction}
                  items={[
                    { value: 'rename', label: 'Rename sheet' },
                    { value: 'duplicate', label: 'Duplicate sheet' },
                    {
                      value: 'remove',
                      label: 'Remove sheet',
                      variant: 'destructive',
                      separatorBefore: true,
                    },
                  ]}
                />
              )}
            </Stack>
          )}
          {last && (
            <Stack direction="row" gap="small" justify="space-between">
              <span role="status">Removed {last.sheet.title}</span>
              <Button
                onClick={() => {
                  setRemoved(removed.slice(0, -1));
                  insert(last.sheet, last.index);
                }}
              >
                Undo
              </Button>
            </Stack>
          )}
        </Stack>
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
    grid-template-rows: auto auto auto 1fr;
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
        & > span { font-size: inherit; min-inline-size: max-content; }
        &[aria-selected="true"] {
          background: var(--s2g-accent-soft);
          &::after { display: none; }
        }
      }
    }
    & > [role="tabpanel"] { grid-area: 1 / 2 / 5; }
  }
  & .workshop-format {
    font-size: var(--s2g-font-size-sm);
    color: var(--s2g-text-secondary);
  }
  & .workshop-errors {
    max-block-size: 8rem;
    overflow: auto;
  }
  & .workshop-preview {
    --s2g-table-column-min: 3ch;
    --s2g-table-inset: var(--s2g-space-2);
    & [aria-invalid="true"] { color: var(--s2g-danger); text-decoration: underline; }
  }
  & .workshop-sheets { grid-area: 4 / 1; }
  & .workshop-empty { grid-area: 2 / 1; padding-inline: var(--s2g-space-3); }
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
      grid-area: 5 / 1;
      margin-block-start: var(--s2g-space-2);
    }
  }
}
`;
