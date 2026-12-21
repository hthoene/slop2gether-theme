import type { RefObject } from 'react';
import { Button, SelectionActions } from '@slop2gether/react';
import { formatFileSize } from '@slop2gether/theme/components/file-input.mjs';
import { reports } from './reports';

export const disabledIds = new Set(
  reports.filter((report) => report.locked).map((report) => report.file),
);

export type ReportSelectionProps = {
  tableRef: RefObject<HTMLTableElement | null>;
  items: typeof reports;
  selectedIds: Set<string>;
  onSelectionChange: (ids: Set<string>) => void;
};

export function ReportSelection({
  tableRef,
  items,
  matches,
  selectedIds,
  onSelectionChange,
  search,
}: ReportSelectionProps & {
  matches: typeof reports;
  search: RefObject<HTMLInputElement | null>;
}) {
  const unlocked = matches.map(({ file }) => file).filter((file) => !disabledIds.has(file));
  const onPage = items.filter(({ file }) => selectedIds.has(file)).length;
  const selectedMatches = unlocked.filter((file) => selectedIds.has(file));
  const outside = selectedIds.size - selectedMatches.length;
  const selectedBytes = reports.reduce(
    (sum, { file, size }) => (selectedIds.has(file) ? sum + size : sum),
    0,
  );

  function updateSelection(ids: Set<string>) {
    const header = tableRef.current?.tHead?.querySelector<HTMLInputElement>('input:enabled');
    (header ?? search.current)?.focus();
    onSelectionChange(ids);
  }

  return (
    <SelectionActions
      aria-label="Export selection"
      count={selectedIds.size}
      countLabel={(count) =>
        `${count} selected overall (${formatFileSize(selectedBytes, 'en-US')}) · ${onPage} on this page` +
        (outside ? ` · ${outside} outside these results` : '')
      }
      clearLabel="Clear all selections"
      onClear={() => updateSelection(new Set())}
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
        <Button onClick={() => updateSelection(new Set(selectedMatches))}>
          Deselect non-matching reports
        </Button>
      )}
    </SelectionActions>
  );
}
