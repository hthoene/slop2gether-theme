import { useLayoutEffect, useRef, type RefObject } from 'react';
import { ActiveFilters } from '@slop2gether/react/active-filters';
import { Button } from '@slop2gether/react/button';
import { CopyButton } from '@slop2gether/react/copy-button';
import { Disclosure } from '@slop2gether/react/disclosure';
import { SelectionActions } from '@slop2gether/react/selection-actions';
import { Stack } from '@slop2gether/react/stack';
import { reports } from './reports';

export const disabledIds = new Set(
  reports.filter((report) => report.locked).map((report) => report.file),
);

export type ReportSelectionProps = {
  tableRef: RefObject<HTMLTableElement | null>;
  items: typeof reports;
  formatSize: (bytes: number) => string;
  selectedIds: Set<string>;
  onSelectionChange: (ids: Set<string>) => void;
};

export function ReportSelection({
  tableRef,
  items,
  formatSize,
  matches,
  selectedIds,
  onSelectionChange,
  previousIds,
  onDeselect,
  search,
}: ReportSelectionProps & {
  matches: typeof reports;
  previousIds?: Set<string>;
  onDeselect: (remaining: Set<string>) => void;
  search: RefObject<HTMLInputElement | null>;
}) {
  const undo = useRef<HTMLButtonElement>(null);
  const removed = previousIds ? previousIds.size - selectedIds.size : 0;
  const unlocked = matches.map(({ file }) => file).filter((file) => !disabledIds.has(file));
  const onPage = items.filter(({ file }) => selectedIds.has(file)).length;
  const selectedMatches = unlocked.filter((file) => selectedIds.has(file));
  const outside = selectedIds.size - selectedMatches.length;
  const selected = reports.filter(({ file }) => selectedIds.has(file));
  const fileNames = selected.map(({ file }) => file).join('\n');
  const selectedBytes = selected.reduce((sum, { size }) => sum + size, 0);

  useLayoutEffect(() => {
    undo.current?.focus();
  }, [previousIds]);

  function updateSelection(ids: Set<string>) {
    const header = tableRef.current?.tHead?.querySelector<HTMLInputElement>('input:enabled');
    (header ?? search.current)?.focus();
    onSelectionChange(ids);
  }

  return (
    <>
      <SelectionActions
        aria-label="Export selection"
        count={selectedIds.size}
        countLabel={(count) =>
          `${count} selected overall (${formatSize(selectedBytes)}) · ${onPage} on this page` +
          (outside ? ` · ${outside} outside these results` : '')
        }
        clearLabel="Clear all selections"
        onClear={() => onDeselect(new Set())}
      >
        {matches.length > items.length && (
          <Button
            variant="primary"
            disabled={!selectedMatches.length || selectedMatches.length === unlocked.length}
            onClick={() => updateSelection(new Set([...selectedIds, ...unlocked]))}
          >
            Select all {unlocked.length} unlocked matches
          </Button>
        )}
        {outside > 0 && (
          <Button onClick={() => onDeselect(new Set(selectedMatches))}>
            Deselect non-matching reports
          </Button>
        )}
      </SelectionActions>
      {previousIds && (
        <div className="bar">
          <span>{removed === 1 ? '1 report deselected' : `${removed} reports deselected`}</span>
          <Button ref={undo} onClick={() => updateSelection(previousIds)}>
            Undo deselection
          </Button>
        </div>
      )}
      {selected.length > 0 && (
        <Disclosure summary="All selected reports">
          <Stack>
            <ActiveFilters
              aria-label="Selected reports"
              filters={selected.map(({ file, title, size }) => ({
                id: file,
                label: `${title} · ${formatSize(size)}`,
              }))}
              removeLabel={({ label }) => `Deselect ${label}`}
              onRemove={(file) => {
                const next = new Set(selectedIds);
                next.delete(file);
                onSelectionChange(next);
              }}
              emptyFocusRef={search}
            />
            <code style={{ whiteSpace: 'pre-wrap' }}>{fileNames}</code>
            <CopyButton text={fileNames}>
              {selected.length === 1 ? 'Copy file name' : `Copy all ${selected.length} file names`}
            </CopyButton>
          </Stack>
        </Disclosure>
      )}
    </>
  );
}
